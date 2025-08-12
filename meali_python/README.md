# Python AI Module for Meali

이 모듈은 Meali 교육 플랫폼의 AI 문제 생성 기능을 담당합니다.

## 기능

- **OCR 텍스트 추출**: 이미지에서 텍스트를 추출합니다
- **AI 문제 생성**: 추출된 텍스트를 기반으로 과목별 문제를 생성합니다
  - 수학 (math)
  - 영어 (english) 
  - 국어 (korean)

## 설치 및 실행

### 1. Python 버전 확인
```bash
python --version  # Python 3.10.12 이상 필요
```

### 2. 환경 변수 설정
```bash
export OPENAI_API_KEY="your-openai-api-key"
```

### 3. 실행

#### 방법 1: uvicorn 직접 실행
```bash
# 개발 모드
uvicorn app:app --reload --host 0.0.0.0 --port 8000

# 프로덕션 모드
uvicorn app:app --host 0.0.0.0 --port 8000
```

#### 방법 2: Python 스크립트 실행
```bash
# Windows
python run.py

# macOS/Linux
python3 run.py
```

#### 방법 3: 배치/셸 스크립트 실행
```bash
# Windows
run.bat

# macOS/Linux
./run.sh
```

### 4. Docker 실행
```bash
# 빌드 및 실행
docker-compose up --build

# 백그라운드 실행
docker-compose up -d
```

## API 엔드포인트

### 헬스체크
```
GET /health
```

### 문제 생성
```
POST /generate
Content-Type: application/json

{
  "image_path": "이미지_경로_또는_URL",
  "subject": "math|english|korean"
}
```

## 응답 형식

### 성공 응답
```json
{
  "subject": "math",
  "problem": "생성된 문제 내용..."
}
```

### 에러 응답
```json
{
  "error": "에러 메시지"
}
```

## 테스트

테스트 이미지 파일들이 포함되어 있습니다:
- `math_test.png`: 수학 문제 테스트용
- `english_test.png`: 영어 문제 테스트용  
- `korean_test.png`: 국어 문제 테스트용

## 구조

```
meali_python/
├── app.py              # FastAPI 메인 애플리케이션
├── ocr_utils.py        # OCR 텍스트 추출 유틸리티
├── services/           # 과목별 문제 생성 서비스
│   ├── math.py        # 수학 문제 생성
│   ├── english.py     # 영어 문제 생성
│   └── korean.py      # 국어 문제 생성
├── requirements.txt    # Python 의존성
└── Dockerfile         # Docker 설정
```

## Spring Boot 연동

Spring Boot 백엔드에서는 `RestTemplate`을 사용하여 이 모듈과 통신합니다:

```java
@Value("${python.module.url:http://localhost:8000}")
private String pythonModuleUrl;

// POST 요청으로 문제 생성
String url = pythonModuleUrl + "/generate";
ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
```

## 문제 해결

### uvicorn 실행 오류
```bash
# 1. 패키지 설치 확인
pip list | grep uvicorn

# 2. 패키지 재설치
pip install --upgrade uvicorn fastapi

# 3. 가상환경 사용
python -m venv venv
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate     # Windows
pip install -r requirements.txt
```

### 포트 충돌
```bash
# 포트 8000 사용 중인 프로세스 확인
# Windows
netstat -ano | findstr :8000

# macOS/Linux
lsof -i :8000

# 다른 포트 사용
uvicorn app:app --host 0.0.0.0 --port 8001
```

## 주의사항

1. **OpenAI API 키**: 문제 생성에 OpenAI API가 필요합니다
2. **이미지 형식**: PNG, JPG, JPEG 등 일반적인 이미지 형식을 지원합니다
3. **메모리 사용량**: OCR 처리 시 메모리를 많이 사용할 수 있습니다
4. **네트워크**: Spring Boot와 통신하기 위해 포트 8000이 열려있어야 합니다
5. **Python 버전**: Python 3.10.12 이상 권장
