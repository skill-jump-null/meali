## ⚡ 시작하기

### 사전 요구사항
- Docker & Docker Compose
- Java 21
- Node.js 18+
- Git
- Python 3.10

### 인프라 서비스 실행
```bash
# Redis, Kafka, Zookeeper 실행
docker-compose -f docker-compose.infra.yml up -d

# 서비스 상태 확인
docker-compose -f docker-compose.infra.yml ps

# 서비스 중지
docker-compose -f docker-compose.infra.yml down
```

### 백엔드 실행
```bash
# 디렉터리 이동
cd meali_be

# 개발 환경 실행 (Docker)
docker-compose up -d

# 또는 로컬 실행
./gradlew bootRun

# 빌드
./gradlew build

# 테스트
./gradlew test

# 운영 환경 실행
docker-compose -f docker-compose.prod.yml up -d
```

### 프론트엔드 실행
```bash
# 디렉터리 이동
cd meali_fe/meali

# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 빌드
npm run build

# 빌드 결과 미리보기
npm run preview

# 린트 검사
npm run lint
```

### WebSocket 서비스 실행
```bash
# 디렉터리 이동
cd meali_websocket/chat-service

# 빌드 및 실행
./gradlew bootRun

# 빌드
./gradlew build
```

### python 서비스 실행
```bash
# 디렉터리 이동
cd meali_python

#배포 파일 실행
./deploy.sh
```

### 전체 서비스 실행 순서
1. **인프라 서비스 실행**: `docker-compose -f docker-compose.infra.yml up -d`
2. **백엔드 서비스 실행**: `cd meali_be && docker-compose up -d`
3. **WebSocket 서비스 실행**: `cd meali_websocket/chat-service && ./gradlew bootRun`
4. **AI 서비스 실행**: `cd meali_python && ./deploy.sh`
5. **프론트엔드 실행**: `cd meali_fe/meali && npm run dev`