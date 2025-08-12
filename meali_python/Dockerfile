FROM python:3.10.12

WORKDIR /app

# Windows에서 사용한 것과 동일한 requirements.txt만 복사
COPY requirements.txt .

# Python 의존성 설치 (Windows에서와 동일)
RUN pip install --no-cache-dir --upgrade pip
RUN pip install --no-cache-dir -r requirements.txt

# 애플리케이션 코드 복사
COPY *.py ./
COPY *.xlsx ./

EXPOSE 8000

CMD ["python", "-m", "uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]