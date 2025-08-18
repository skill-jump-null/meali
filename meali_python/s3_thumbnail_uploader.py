import boto3
import io
import os
import uuid
from PIL import Image, ImageDraw, ImageFont
import textwrap
from botocore.exceptions import ClientError
from config import Config

def create_thumbnail_image(text: str, width: int = 1280, height: int = 720):
    """
    텍스트를 기반으로 썸네일 이미지 생성
    """
    # 이미지 생성 (흰색 배경)
    img = Image.new('RGB', (width, height), color='white')
    draw = ImageDraw.Draw(img)
    
    try:
        # 한글 폰트 사용 시도 (우선순위 순)
        font_size = 30
        font_paths = [
            "/usr/share/fonts/truetype/nanum/NanumGothic.ttf",  # Ubuntu/Debian
            "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf",
            "/usr/share/fonts/truetype/nanum/NanumBarunGothic.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",  # 대체 폰트
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
            "/System/Library/Fonts/AppleGothic.ttf",  # macOS
            "malgun.ttf"  # Windows
        ]
        
        font = None
        for font_path in font_paths:
            try:
                if os.path.exists(font_path):
                    font = ImageFont.truetype(font_path, font_size)
                    print(f"폰트 로드 성공: {font_path}")
                    break
            except Exception as e:
                print(f"폰트 로드 실패 {font_path}: {e}")
                continue
        
        # 모든 폰트가 실패하면 기본 폰트 사용
        if font is None:
            font = ImageFont.load_default()
            print("기본 폰트 사용")
        
    except Exception as e:
        print(f"폰트 설정 오류: {e}")
        font = ImageFont.load_default()
    
    # 텍스트를 이미지 너비에 맞게 줄바꿈
    margin = 10
    max_width = width - 2 * margin
    
    # 텍스트 줄바꿈
    lines = []
    words = text.split()
    current_line = ""
    
    for word in words:
        test_line = current_line + " " + word if current_line else word
        bbox = draw.textbbox((0, 0), test_line, font=font)
        text_width = bbox[2] - bbox[0]
        
        if text_width <= max_width:
            current_line = test_line
        else:
            if current_line:
                lines.append(current_line)
                current_line = word
            else:
                # 단어가 너무 긴 경우 강제로 줄바꿈
                lines.append(word[:20] + "..." if len(word) > 20 else word)
                current_line = ""
    
    if current_line:
        lines.append(current_line)
    
    # 텍스트 그리기
    y_offset = margin
    line_height = 40
    
    for line in lines:
        if y_offset + line_height > height - margin:
            break  # 이미지 높이를 초과하는 경우 중단
        draw.text((margin, y_offset), line, fill='black', font=font)
        y_offset += line_height
    
    return img

def upload_to_s3(image: Image.Image, subject: str) -> str:
    """
    이미지를 S3에 업로드하고 URL 반환
    """
    try:
        # S3 클라이언트 생성
        s3_client = boto3.client(
            's3',
            aws_access_key_id=Config.AWS_ACCESS_KEY_ID,
            aws_secret_access_key=Config.AWS_SECRET_ACCESS_KEY,
            region_name=Config.AWS_S3_REGION
        )
        
        # 이미지를 바이트 스트림으로 변환
        img_buffer = io.BytesIO()
        image.save(img_buffer, format='PNG')
        img_buffer.seek(0)
        
        # 파일명 생성 (UUID 사용)
        file_name = f"{uuid.uuid4().hex}.png"
        s3_key = f"problem/thumbnail/{subject}/{file_name}"
        
        # S3에 업로드 (공개 읽기 권한 부여)
        s3_client.upload_fileobj(
            img_buffer,
            Config.AWS_S3_BUCKET,
            s3_key,
            ExtraArgs={
                'ContentType': 'image/png',
                'ACL': 'public-read'  # 공개 읽기 권한 부여
            }
        )
        
        # 업로드된 파일의 URL 생성
        url = f"https://{Config.AWS_S3_BUCKET}.s3.{Config.AWS_S3_REGION}.amazonaws.com/{s3_key}"
        return url
        
    except ClientError as e:
        raise Exception(f"S3 업로드 실패: {str(e)}")
    except Exception as e:
        raise Exception(f"썸네일 업로드 중 오류: {str(e)}")

def generate_and_upload_thumbnail(text: str, subject: str) -> str:
    """
    텍스트를 기반으로 썸네일 이미지를 생성하고 S3에 업로드하여 URL 반환
    """
    try:
        # 썸네일 이미지 생성
        thumbnail_image = create_thumbnail_image(text)
        
        # S3에 업로드
        thumbnail_url = upload_to_s3(thumbnail_image, subject)
        
        return thumbnail_url
        
    except Exception as e:
        # 오류 발생 시 기본 오류 메시지 반환 (또는 기본 이미지 URL)
        print(f"썸네일 생성/업로드 오류: {str(e)}")
        return f"⚠️ 썸네일 생성 실패: {str(e)}"
