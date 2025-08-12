# 문제 생성 서비스 (Problem Generation Service)

이 서비스는 S3에 저장된 이미지와 과목 정보를 받아서 파이썬 모듈을 통해 문제를 생성하는 Spring Boot 애플리케이션입니다.

## 🚀 주요 기능

- S3 이미지 경로와 과목을 받아서 문제 생성
- 수학, 영어, 국어 과목 지원
- 파이썬 모듈과의 HTTP 통신
- RESTful API 제공
- Swagger UI를 통한 API 문서화

## 📁 프로젝트 구조

```
src/main/java/com/example/meali/problem/
├── controller/
│   └── ProblemController.java          # REST API 엔드포인트
├── service/
│   └── ProblemService.java             # 비즈니스 로직 및 파이썬 모듈 통신
└── dto/
    ├── request/
    │   └── ProblemRequest.java         # 요청 DTO
    └── response/
        └── ProblemResponse.java        # 응답 DTO
```

## 🛠️ 기술 스택

- **Backend**: Spring Boot 3.x
- **Language**: Java 17+
- **Build Tool**: Gradle
- **API Documentation**: Swagger/OpenAPI 3
- **HTTP Client**: RestTemplate
- **Validation**: Jakarta Validation

## 📋 API 엔드포인트

### 1. 문제 생성
```
POST /api/v1/problems/generate
```

**Request Body:**
```json
{
  "imagePath": "s3://bucket-name/path/to/image.jpg",
  "subject": "math"
}
```

**Response:**
```json
{
  "success": true,
  "message": "문제가 성공적으로 생성되었습니다.",
  "data": {
    "subject": "math",
    "problem": "생성된 문제 내용..."
  }
}
```

### 2. 서비스 상태 확인
```
GET /api/v1/problems/health
```

## ⚙️ 설정

### application.properties
```properties
# Python 모듈 서버 URL
python.module.url=http://localhost:8000
```

### 환경 변수
- `PYTHON_MODULE_URL`: 파이썬 모듈 서버 URL (기본값: http://localhost:8000)

## 🔧 파이썬 모듈 실행

### 1. 의존성 설치
```bash
pip install -r requirements.txt
```

**주요 패키지:**
- `fastapi`: 웹 API 프레임워크
- `uvicorn`: ASGI 서버
- `paddleocr`: OCR 엔진 (한국어 지원)
- `paddlepaddle`: PaddleOCR 백엔드
- `openai`: AI 문제 생성
- `pandas`: 데이터 처리
- `requests`: HTTP 통신

### 2. 모듈 실행
```bash
python run_python_module.py
```

파이썬 모듈은 기본적으로 `http://localhost:8000`에서 실행됩니다.

**참고:** PaddleOCR은 첫 실행 시 필요한 모델을 자동으로 다운로드합니다.

### 3. API 문서 확인
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 📝 사용 예시

### cURL을 사용한 테스트
```bash
# 문제 생성 요청
curl -X POST "http://localhost:8080/api/v1/problems/generate" \
  -H "Content-Type: application/json" \
  -d '{
    "imagePath": "s3://my-bucket/images/math-problem.jpg",
    "subject": "math"
  }'

# 서비스 상태 확인
curl "http://localhost:8080/api/v1/problems/health"
```

### JavaScript/TypeScript 예시
```typescript
const response = await fetch('/api/v1/problems/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    imagePath: 's3://bucket-name/path/to/image.jpg',
    subject: 'english'
  })
});

const result = await response.json();
console.log(result);
```

## 🚨 주의사항

1. **파이썬 모듈 실행**: 문제 생성 서비스를 사용하기 전에 반드시 파이썬 모듈을 실행해야 합니다.

2. **S3 이미지 경로**: 이미지 경로는 S3 URL 형식(`s3://bucket-name/path/to/image.jpg`)이어야 합니다.

3. **과목 지원**: 현재 지원하는 과목은 `math`, `english`, `korean`입니다.

4. **에러 처리**: 파이썬 모듈 연결 실패 시 적절한 에러 메시지가 반환됩니다.

## 🔍 로깅

서비스는 다음 정보를 로깅합니다:
- 문제 생성 요청 정보
- 파이썬 모듈 통신 상태
- 에러 발생 시 상세 정보

로그 레벨은 `application.properties`에서 조정할 수 있습니다.

## 🧪 테스트

### 단위 테스트
```bash
./gradlew test
```

### 통합 테스트
```bash
./gradlew integrationTest
```

## 📚 추가 정보

- [Spring Boot 공식 문서](https://spring.io/projects/spring-boot)
- [FastAPI 공식 문서](https://fastapi.tiangolo.com/)
- [Swagger UI](https://swagger.io/tools/swagger-ui/)
