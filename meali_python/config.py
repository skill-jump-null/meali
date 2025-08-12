import os
from dotenv import load_dotenv

# Docker 환경에서는 환경변수가 이미 설정되어 있으므로 .env 파일 로드는 선택적
if os.path.exists('.env'):
    load_dotenv()

class Config:
    # AWS 설정
    AWS_ACCESS_KEY_ID = os.getenv('AWS_ACCESS_KEY_ID')
    AWS_SECRET_ACCESS_KEY = os.getenv('AWS_SECRET_ACCESS_KEY')
    AWS_S3_BUCKET = os.getenv('AWS_S3_BUCKET', 'meali-bucket')
    AWS_S3_REGION = os.getenv('AWS_S3_REGION', 'ap-northeast-2')

    # OpenAI 설정
    OPENAI_API_KEY = os.getenv('OPENAI_API_KEY')

    # S3 폴더 경로
    S3_PROBLEM_PROCESSED_FOLDER = os.getenv('S3_PROBLEM_PROCESSED_FOLDER', 'problems/processed')

    # 운영환경 여부
    IS_PRODUCTION = os.getenv('ENVIRONMENT', 'development') == 'production'

    @classmethod
    def validate(cls):
        """필수 환경변수 검증"""
        required_vars = [
            'AWS_ACCESS_KEY_ID',
            'AWS_SECRET_ACCESS_KEY',
            'OPENAI_API_KEY'
        ]

        missing_vars = []
        for var in required_vars:
            if not getattr(cls, var):
                missing_vars.append(var)

        if missing_vars:
            raise ValueError(f"필수 환경변수가 설정되지 않았습니다: {', '.join(missing_vars)}")

        print("✅ 모든 환경변수가 올바르게 설정되었습니다.")
        print(f"📦 S3 버킷: {cls.AWS_S3_BUCKET}")
        print(f"🌍 AWS 리전: {cls.AWS_S3_REGION}")
        print(f"🔧 운영환경: {cls.IS_PRODUCTION}")