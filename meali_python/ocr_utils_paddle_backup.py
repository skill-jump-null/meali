from paddleocr import PaddleOCR
import os
import requests
from urllib.parse import urlparse
import tempfile
import threading
import time
import queue
import atexit
import multiprocessing as mp
from concurrent.futures import ProcessPoolExecutor, as_completed
import logging
import pickle

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# 프로세스별 OCR 인스턴스 (전역)
_process_ocr = None

def _init_worker_process():
    """워커 프로세스 초기화 함수"""
    global _process_ocr
    try:
        print(f"워커 프로세스 {os.getpid()} OCR 초기화 중...")
        _process_ocr = PaddleOCR(lang="korean")
        print(f"워커 프로세스 {os.getpid()} OCR 초기화 완료")
    except Exception as e:
        print(f"워커 프로세스 {os.getpid()} OCR 초기화 실패: {e}")
        raise

def _process_ocr_task(image_path: str) -> dict:
    """개별 프로세스에서 실행되는 OCR 처리 함수"""
    global _process_ocr
    
    try:
        start_time = time.time()
        process_id = os.getpid()
        
        # OCR 인스턴스가 없으면 생성
        if _process_ocr is None:
            _init_worker_process()
        
        print(f"프로세스 {process_id}: OCR 처리 시작 - {image_path}")
        
        # URL인지 로컬 파일인지 확인
        if image_path.startswith(('http://', 'https://')):
            # S3 URL에서 이미지 다운로드
            response = requests.get(image_path, timeout=30)
            response.raise_for_status()

            # 임시 파일로 저장
            with tempfile.NamedTemporaryFile(delete=False, suffix='.png') as temp_file:
                temp_file.write(response.content)
                temp_path = temp_file.name

            try:
                # OCR 처리
                result = _process_ocr.predict(temp_path)
                final_text = " ".join(result[0]['rec_texts']) if result and len(result) > 0 and result[0] else ""
                
            finally:
                # 임시 파일 삭제
                if os.path.exists(temp_path):
                    os.unlink(temp_path)
        else:
            # 로컬 파일 처리
            if not os.path.exists(image_path):
                raise FileNotFoundError(f"{image_path} 파일이 없습니다.")

            result = _process_ocr.predict(image_path)
            final_text = " ".join(result[0]['rec_texts']) if result and len(result) > 0 and result[0] else ""
        
        process_time = time.time() - start_time
        print(f"프로세스 {process_id}: OCR 처리 완료 ({process_time:.2f}초)")
        
        return {
            'success': True,
            'text': final_text,
            'process_time': process_time,
            'process_id': process_id
        }
        
    except Exception as e:
        error_msg = f"프로세스 {os.getpid()}: OCR 처리 실패 - {str(e)}"
        print(error_msg)
        return {
            'success': False,
            'error': error_msg,
            'text': '',
            'process_time': 0,
            'process_id': os.getpid()
        }

class MultiprocessOCRPool:
    def __init__(self, max_workers=3, timeout=30):
        """
        멀티프로세싱 기반 OCR 풀
        
        Args:
            max_workers: 최대 워커 프로세스 수
            timeout: OCR 처리 타임아웃 (초)
        """
        self.max_workers = max_workers
        self.timeout = timeout
        
        # 프로세스 풀 생성
        logger.info(f"멀티프로세싱 OCR 풀 초기화 - 워커 수: {max_workers}")
        
        self.executor = ProcessPoolExecutor(
            max_workers=max_workers,
            initializer=_init_worker_process,
            mp_context=mp.get_context('spawn')  # spawn 방식 사용 (안전)
        )
        
        # 통계
        self.stats = {
            'total_requests': 0,
            'successful_requests': 0,
            'failed_requests': 0,
            'timeout_requests': 0,
            'total_process_time': 0.0
        }
        
        self.stats_lock = threading.Lock()
        
        # 정리 함수 등록
        atexit.register(self.cleanup)
        
        logger.info("멀티프로세싱 OCR 풀 초기화 완료")
    
    def process_ocr(self, image_path: str) -> str:
        """OCR 처리 (멀티프로세싱)"""
        with self.stats_lock:
            self.stats['total_requests'] += 1
        
        try:
            logger.info(f"OCR 처리 요청 제출: {image_path}")
            
            # 프로세스 풀에 작업 제출
            future = self.executor.submit(_process_ocr_task, image_path)
            
            # 결과 대기 (타임아웃 포함)
            result = future.result(timeout=self.timeout)
            
            # 통계 업데이트
            with self.stats_lock:
                if result['success']:
                    self.stats['successful_requests'] += 1
                    self.stats['total_process_time'] += result['process_time']
                else:
                    self.stats['failed_requests'] += 1
            
            if result['success']:
                logger.info(f"OCR 처리 성공: {result['text'][:50]}... (프로세스: {result['process_id']})")
                return result['text']
            else:
                logger.error(f"OCR 처리 실패: {result['error']}")
                raise Exception(result['error'])
                
        except TimeoutError:
            logger.error(f"OCR 처리 타임아웃: {image_path}")
            with self.stats_lock:
                self.stats['timeout_requests'] += 1
            raise Exception(f"OCR 처리 타임아웃: {self.timeout}초 초과")
            
        except Exception as e:
            logger.error(f"OCR 처리 중 오류: {str(e)}")
            with self.stats_lock:
                self.stats['failed_requests'] += 1
            raise Exception(f"OCR 처리 중 오류: {str(e)}")
    
    def get_stats(self):
        """통계 정보 반환"""
        with self.stats_lock:
            stats = self.stats.copy()
            
        # 평균 처리 시간 계산
        if stats['successful_requests'] > 0:
            stats['avg_process_time'] = stats['total_process_time'] / stats['successful_requests']
        else:
            stats['avg_process_time'] = 0.0
            
        return stats
    
    def cleanup(self):
        """리소스 정리"""
        logger.info("멀티프로세싱 OCR 풀 정리 중...")
        try:
            self.executor.shutdown(wait=True, timeout=10)
            logger.info("멀티프로세싱 OCR 풀 정리 완료")
        except Exception as e:
            logger.error(f"OCR 풀 정리 중 오류: {e}")

# 전역 멀티프로세싱 OCR 풀
ocr_pool = MultiprocessOCRPool(
    max_workers=3,  # t2.xlarge에 적합한 프로세스 수
    timeout=30      # 30초 타임아웃
)

def extract_text_from_image(image_path: str) -> str:
    """
    로컬 파일 경로 또는 S3 URL에서 이미지를 읽어 OCR 처리
    멀티프로세싱 버전
    """
    try:
        logger.info(f"OCR 텍스트 추출 시작: {image_path}")
        result = ocr_pool.process_ocr(image_path)
        logger.info(f"OCR 텍스트 추출 완료: {image_path}")
        return result
        
    except Exception as e:
        logger.error(f"OCR 텍스트 추출 실패: {image_path} - {str(e)}")
        raise Exception(f"OCR 처리 중 오류 발생: {str(e)}")

def get_ocr_pool_stats():
    """풀 상태 확인용 함수"""
    return ocr_pool.get_stats()
