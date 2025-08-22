from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import os
from config import Config
from ocr_utils import extract_text_from_image, get_ocr_pool_stats
from openai import OpenAI
from services import math, english, korean
from s3_thumbnail_uploader import generate_and_upload_thumbnail

# 환경변수 검증
try:
    Config.validate()
except ValueError as e:
    print(f"설정 오류: {e}")
    exit(1)

app = FastAPI(title="Problem Generator API", version="1.0.0")

# OpenAI 클라이언트 초기화
client = OpenAI(api_key=Config.OPENAI_API_KEY)

class ProblemRequest(BaseModel):
    image_path: str
    subject: str

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "message": "Python AI module is running",
        "config": {
            "aws_configured": bool(Config.AWS_ACCESS_KEY_ID),
            "openai_configured": bool(Config.OPENAI_API_KEY),
            "s3_bucket": Config.AWS_S3_BUCKET
        }
    }

@app.get("/ocr-stats")
def ocr_pool_stats():
    """OCR 풀 상태 확인"""
    try:
        stats = get_ocr_pool_stats()
        return {
            "status": "success",
            "ocr_pool": stats
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }

@app.post("/generate")
def generate_problem(req: ProblemRequest):
    try:
        # OCR로 텍스트 추출
        extracted_text = extract_text_from_image(req.image_path)
        subject = req.subject.lower()
        
        if subject == "math":
            # Math는 S3 URL 반환
            problem_url = math.process_math(req.image_path)
            if problem_url.startswith("⚠️"):
                return {"error": problem_url}
            return {
                "subject": "math", 
                "problem": problem_url,
                "thumbnailUrl": problem_url  # math의 경우 problem과 동일
            }
        elif subject == "english":
            # English는 JSON 형태 반환
            result = english.generate_english_problem(extracted_text)
            problem_text = result.get("problem", "")
            
            # 텍스트 기반 썸네일 생성 및 S3 업로드
            thumbnail_url = generate_and_upload_thumbnail(problem_text, subject)
            
            return {
                "subject": "english",
                "problem": problem_text,
                "answer": result.get("answer", ""),
                "thumbnailUrl": thumbnail_url
            }
        elif subject == "korean":
            # Korean은 JSON 형태 반환
            result = korean.generate_korean_problem(extracted_text)
            problem_text = result.get("problem", "")
            
            # 텍스트 기반 썸네일 생성 및 S3 업로드
            thumbnail_url = generate_and_upload_thumbnail(problem_text, subject)
            
            return {
                "subject": "korean",
                "problem": problem_text,
                "answer": result.get("answer", ""),
                "thumbnailUrl": thumbnail_url
            }
        else:
            return {"error": f"지원하지 않는 과목입니다: {subject}"}
    except Exception as e:
        return {"error": f"문제 생성 중 오류 발생: {str(e)}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
