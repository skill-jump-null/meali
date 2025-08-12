from paddleocr import PaddleOCR
import os
import requests
from urllib.parse import urlparse
import tempfile

# OCR 인스턴스 초기화
ocr = PaddleOCR(lang="korean")

def extract_text_from_image(image_path: str) -> str:
    """
    로컬 파일 경로 또는 S3 URL에서 이미지를 읽어 OCR 처리
    """
    try:
        # URL인지 로컬 파일인지 확인
        if image_path.startswith(('http://', 'https://')):
            # S3 URL에서 이미지 다운로드
            print(f"S3 URL에서 이미지 다운로드 중: {image_path}")
            response = requests.get(image_path, timeout=30)
            response.raise_for_status()

            # 임시 파일로 저장
            with tempfile.NamedTemporaryFile(delete=False, suffix='.png') as temp_file:
                temp_file.write(response.content)
                temp_path = temp_file.name

            try:
                # OCR 처리
                print(f"OCR 처리 중: {temp_path}")
                result = ocr.ocr(temp_path, cls=True)

                # 결과 텍스트 추출
                extracted_texts = []
                if result and result[0]:
                    for line in result[0]:
                        if line and len(line) > 1:
                            extracted_texts.append(line[1][0])

                final_text = " ".join(extracted_texts) if extracted_texts else ""
                print(f"추출된 텍스트: {final_text}")
                return final_text

            finally:
                # 임시 파일 삭제
                if os.path.exists(temp_path):
                    os.unlink(temp_path)
        else:
            # 로컬 파일 처리
            if not os.path.exists(image_path):
                raise FileNotFoundError(f"{image_path} 파일이 없습니다.")

            print(f"로컬 이미지 OCR 처리 중: {image_path}")
            result = ocr.ocr(image_path, cls=True)

            # 결과 텍스트 추출
            extracted_texts = []
            if result and result[0]:
                for line in result[0]:
                    if line and len(line) > 1:
                        extracted_texts.append(line[1][0])

            final_text = " ".join(extracted_texts) if extracted_texts else ""
            print(f"추출된 텍스트: {final_text}")
            return final_text

    except Exception as e:
        print(f"OCR 처리 중 오류 발생: {str(e)}")
        raise Exception(f"OCR 처리 중 오류 발생: {str(e)}")