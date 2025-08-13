import easyocr
import os
import requests
from urllib.parse import urlparse
import tempfile
import threading
import time
import queue
import atexit
import logging

# 로깅 설정
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EasyOCRPool:
    def __init__(self, initial_size=3, max_size=6, languages=['ko', 'en']):
        """
        EasyOCR 기반 풀
        
        Args:
            initial_size: 초기 풀 크기
            max_size: 최대 풀 크기  
            languages: 지원 언어 ['ko', 'en']
        """
        self.initial_size = initial_size
        self.max_size = max_size
        self.languages = languages
        
        # 풀 관리
        self.ocr_queue = queue.Queue()
        self.in_use = set()
        self.total_created = 0
        
        # 스레드 안전성
        self.stats_lock = threading.Lock()
        self.pool_lock = threading.Lock()
        
        # 통계
        self.stats = {
            'total_requests': 0,
            'successful_requests': 0,
            'failed_requests': 0,
            'avg_process_time': 0.0,
            'peak_usage': 0
        }
        
        logger.info(f"EasyOCR 풀 초기화 시작 - 크기: {initial_size}, 언어: {languages}")
        
        # 초기 풀 생성 (백그라운드에서)
        self._create_initial_pool()
        
        # 정리 함수 등록
        atexit.register(self.cleanup)
    
    def _create_initial_pool(self):
        """초기 풀을 백그라운드에서 생성"""
        def create_pool():
            try:
                for i in range(self.initial_size):
                    logger.info(f"EasyOCR 인스턴스 {i+1}/{self.initial_size} 생성 중...")
                    start_time = time.time()
                    
                    # EasyOCR 인스턴스 생성 (GPU=False로 안정성 확보)
                    reader = easyocr.Reader(self.languages, gpu=False, verbose=False)
                    creation_time = time.time() - start_time
                    
                    # 큐에 추가
                    self.ocr_queue.put(reader)
                    
                    with self.stats_lock:
                        self.total_created += 1
                    
                    logger.info(f"EasyOCR 인스턴스 {i+1} 생성 완료 ({creation_time:.2f}초)")
                
                logger.info(f"EasyOCR 풀 초기화 완료! 총 {self.initial_size}개 인스턴스")
                
            except Exception as e:
                logger.error(f"EasyOCR 풀 초기화 실패: {e}")
        
        # 백그라운드 스레드에서 실행
        thread = threading.Thread(target=create_pool, name="EasyOCR-Pool-Init", daemon=True)
        thread.start()
    
    def get_ocr(self):
        """OCR 인스턴스 대여"""
        with self.stats_lock:
            self.stats['total_requests'] += 1
            self.stats['peak_usage'] = max(self.stats['peak_usage'], len(self.in_use))
        
        try:
            # 최대 10초 대기 (EasyOCR은 PaddleOCR보다 빠름)
            reader = self.ocr_queue.get(timeout=10)
            
            with self.pool_lock:
                self.in_use.add(reader)
            
            logger.info(f"EasyOCR 인스턴스 대여 - 사용중: {len(self.in_use)}, 대기: {self.ocr_queue.qsize()}")
            return reader
            
        except queue.Empty:
            # 풀이 부족하면 임시 인스턴스 생성
            logger.warning("EasyOCR 풀 부족 - 임시 인스턴스 생성")
            
            try:
                temp_reader = easyocr.Reader(self.languages, gpu=False, verbose=False)
                
                with self.pool_lock:
                    self.in_use.add(temp_reader)
                
                return temp_reader
                
            except Exception as e:
                logger.error(f"임시 EasyOCR 인스턴스 생성 실패: {e}")
                raise
    
    def return_ocr(self, reader):
        """OCR 인스턴스 반납"""
        if reader is None:
            return
        
        with self.pool_lock:
            if reader in self.in_use:
                self.in_use.remove(reader)
        
        # 풀 크기 제한 확인 후 반납
        if self.ocr_queue.qsize() < self.max_size:
            self.ocr_queue.put(reader)
            logger.info(f"EasyOCR 인스턴스 반납 - 사용중: {len(self.in_use)}, 대기: {self.ocr_queue.qsize()}")
        else:
            logger.info("EasyOCR 풀 가득참 - 인스턴스 폐기")
    
    def get_pool_stats(self):
        """풀 통계 정보"""
        with self.stats_lock:
            with self.pool_lock:
                stats = self.stats.copy()
                stats.update({
                    'available': self.ocr_queue.qsize(),
                    'in_use': len(self.in_use),
                    'total_created': self.total_created,
                    'max_size': self.max_size
                })
                return stats
    
    def cleanup(self):
        """리소스 정리"""
        logger.info("EasyOCR 풀 정리 중...")
        stats = self.get_pool_stats()
        logger.info(f"EasyOCR 풀 최종 통계: {stats}")

# 전역 EasyOCR 풀 (t2.xlarge 최적화)
ocr_pool = EasyOCRPool(
    initial_size=5,      # 초기 5개
    max_size=8,          # 최대 8개 (메모리 절약)
    languages=['ko', 'en']  # 한국어 + 영어
)

def extract_text_from_image(image_path: str) -> str:
    """
    EasyOCR을 사용한 텍스트 추출
    """
    # OCR 인스턴스 대여
    reader = ocr_pool.get_ocr()
    
    try:
        # URL인지 로컬 파일인지 확인
        if image_path.startswith(('http://', 'https://')):
            # S3 URL에서 이미지 다운로드
            logger.info(f"S3 URL에서 이미지 다운로드 중: {image_path}")
            response = requests.get(image_path, timeout=30)
            response.raise_for_status()

            # 임시 파일로 저장
            with tempfile.NamedTemporaryFile(delete=False, suffix='.png') as temp_file:
                temp_file.write(response.content)
                temp_path = temp_file.name

            try:
                # EasyOCR 처리
                logger.info(f"EasyOCR 처리 중: {temp_path}")
                start_time = time.time()
                
                # EasyOCR은 결과가 다른 형태: [(bbox, text, confidence), ...]
                results = reader.readtext(temp_path)
                process_time = time.time() - start_time
                
                # 텍스트만 추출 (신뢰도 0.1 이상)
                texts = [result[1] for result in results if len(result) >= 3 and result[2] > 0.1]
                final_text = " ".join(texts)
                
                logger.info(f"추출된 텍스트: {final_text} (처리시간: {process_time:.2f}초)")
                return final_text

            finally:
                # 임시 파일 삭제
                if os.path.exists(temp_path):
                    os.unlink(temp_path)
        else:
            # 로컬 파일 처리
            if not os.path.exists(image_path):
                raise FileNotFoundError(f"{image_path} 파일이 없습니다.")

            logger.info(f"로컬 이미지 EasyOCR 처리 중: {image_path}")
            start_time = time.time()
            
            results = reader.readtext(image_path)
            process_time = time.time() - start_time
            
            # 텍스트만 추출 (신뢰도 0.1 이상)
            texts = [result[1] for result in results if len(result) >= 3 and result[2] > 0.1]
            final_text = " ".join(texts)
            
            logger.info(f"추출된 텍스트: {final_text} (처리시간: {process_time:.2f}초)")
            return final_text

    except Exception as e:
        logger.error(f"EasyOCR 처리 중 오류 발생: {str(e)}")
        raise Exception(f"EasyOCR 처리 중 오류 발생: {str(e)}")
    
    finally:
        # OCR 인스턴스 반납
        ocr_pool.return_ocr(reader)

def get_ocr_pool_stats():
    """풀 상태 확인용 함수"""
    return ocr_pool.get_pool_stats()
