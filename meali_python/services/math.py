import os
import random
import pandas as pd
import boto3
from botocore.exceptions import ClientError
from openai import OpenAI
from config import Config
from ocr_utils import extract_text_from_image

# OpenAI 클라이언트 초기화
client = OpenAI(api_key=Config.OPENAI_API_KEY)

# S3 클라이언트 초기화
s3_client = boto3.client(
    's3',
    region_name=Config.AWS_S3_REGION,
    aws_access_key_id=Config.AWS_ACCESS_KEY_ID,
    aws_secret_access_key=Config.AWS_SECRET_ACCESS_KEY
)

def load_curriculum(file_path: str) -> str:
    """교과과정 엑셀 파일 로드"""
    try:
        df = pd.read_excel(file_path)
        curriculum_lines = [f"{row['성취기준코드']} {row['성취기준내용']}" for _, row in df.iterrows()]
        return "\n".join(curriculum_lines)
    except Exception as e:
        print(f"교과과정 파일 로드 실패: {e}")
        return ""

def classify_curriculum(problem_text: str, curriculum_text: str) -> str:
    """GPT를 사용하여 문제를 교육과정 코드로 분류"""
    prompt = f"""다음 수학 문제를 분석하고 가장 적합한 교육과정 코드를 찾아주세요.

## 문제
{problem_text}

## 교육과정
{curriculum_text}

## 출력형식
교육과정 코드만 반환해주세요. 예: [9수01-01]"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "당신은 한국 수학 교육과정 전문가입니다. 주어진 문제를 분석하여 가장 적합한 교육과정 코드를 찾아주세요."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.1
        )

        result = response.choices[0].message.content.strip()
        # 대괄호 제거하고 코드만 추출
        if '[' in result and ']' in result:
            result = result.split('[')[1].split(']')[0]

        print(f"분류된 교육과정 코드: {result}")
        return result

    except Exception as e:
        print(f"GPT 분류 실패: {e}")
        return "기본코드"

def get_random_problem_from_s3(code: str) -> str:
    """S3에서 해당 코드의 PNG 파일 중 하나를 랜덤하게 선택하여 S3 URL 반환"""
    s3_prefix = f"{Config.S3_PROBLEM_PROCESSED_FOLDER}/{code}/"

    try:
        print(f"S3에서 문제 검색 중: {Config.AWS_S3_BUCKET}/{s3_prefix}")

        response = s3_client.list_objects_v2(
            Bucket=Config.AWS_S3_BUCKET,
            Prefix=s3_prefix
        )

        if 'Contents' not in response:
            return f"⚠️ 코드 {code}의 문제 파일이 S3에 없습니다."

        # PNG 파일만 필터링
        png_files = [obj['Key'] for obj in response['Contents']
                    if obj['Key'].endswith('.png')]

        if not png_files:
            return f"⚠️ 코드 {code}에 PNG 파일이 없습니다."

        # 랜덤하게 파일 선택
        chosen_file = random.choice(png_files)

        # S3 URL 생성
        s3_url = f"https://{Config.AWS_S3_BUCKET}.s3.{Config.AWS_S3_REGION}.amazonaws.com/{chosen_file}"
        print(f"선택된 문제 URL: {s3_url}")
        return s3_url

    except ClientError as e:
        error_msg = f"⚠️ S3 접근 오류: {e}"
        print(error_msg)
        return error_msg

def process_math(image_path: str) -> str:
    """수학 문제 처리 메인 함수"""
    try:
        print(f"수학 문제 처리 시작: {image_path}")

        # OCR로 텍스트 추출
        problem_text = extract_text_from_image(image_path)
        if not problem_text:
            return "⚠️ 이미지에서 텍스트를 추출할 수 없습니다."

        # 교과과정 로드
        curriculum_text = load_curriculum("초중고 수학 교과과정.xlsx")
        if not curriculum_text:
            return "⚠️ 교과과정 파일을 로드할 수 없습니다."

        # GPT로 분류 코드 찾기
        code = classify_curriculum(problem_text, curriculum_text)

        # 해당 코드에서 S3에서 랜덤 문제 URL 추출
        s3_url = get_random_problem_from_s3(code)
        return s3_url

    except Exception as e:
        error_msg = f"⚠️ 수학 문제 처리 중 오류: {e}"
        print(error_msg)
        return error_msg