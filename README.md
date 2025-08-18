# 📣 프로젝트 메아리

> **"한 번의 가르침이 다음 세대의 멘토를 만듭니다."**  
> 메아리는 대학생 멘토와 지역 초·중·고 멘티를 실시간으로 연결해  
> 배움의 '메아리(선순환)'를 만들어 가는 **WebRTC 기반 교육 기부 플랫폼**입니다.

## 📖 개요

메아리는 지리·경제적 제약 없이 양질의 교육 기회를 제공하고, 멘토 → 멘티 → 멘토로 이어지는 선순환 학습 생태계를 구축하는 것을 목적으로 합니다.

**핵심 가치**는 **연결성** (실시간 양방향 소통), **지속성** (멘티의 멘토 전환), **확장성** (AI 맞춤 학습)을 바탕으로 하며, **멘토, 멘티, 관리자 세 역할(role)**의 유저가 모두 활용할 수 있는 교육기부 플랫폼입니다.

###  핵심 브랜드 메시지
- **"메아리, 배움은 더욱더 울려 퍼집니다"** - 가르침이 번져나가는 선순환 교육 플랫폼
- **"오늘의 생동감과 몰입, 내일의 나눔이 됩니다"** - 기술과 함께하는 학습의 힘
- **"한번의 질문, 열 배의 깨우침을 줍니다"** - AI를 이용한 자기주도학습의 확장

## 🚀 역할별 기능

#### 🧑‍🏫 멘토 (대학생)
- **멘토링 방 관리**: 멘티들과의 학습 공간 운영
- **실시간 화상회의**: WebRTC 기반 비대면 수업 진행
- **공동 주석 기능** `🔥핵심 기능`: 화면 공유 중 실시간으로 함께 쓰고 그리며 학습 지도
- **멘티 관리**: 멘티 목록 조회 및 학습 현황 파악
- **채팅 및 공지**: 실시간 소통과 공지사항 전달

#### 🧑‍🎓 멘티 (초·중·고등학생)
- **멘토링 수강**: 멘토와의 1:N 학습 참여
- **AI 학습 지원** `🔥핵심 기능`: 모르는 문제 사진 촬영 시 AI가 맞춤형 유사 문제 생성 또는 추천
- **자기주도 학습**: AI 생성 문제를 통한 반복 학습
- **학습 커뮤니티**: 채팅을 통한 동료 멘티들과의 소통
- **실시간 학습**: 화면공유를 통한 양방향 소통 학습

#### 👨‍💼 관리자
- **사용자 관리**: 멘토/멘티/관리자 계정 생성 및 관리
- **방 관리**: 멘토링 방 생성, 수정, 삭제, 멤버 관리
- **CSV 대량 등록** `🔥핵심 기능`: Excel/CSV 파일을 통한 사용자 일괄 등록
- **시스템 모니터링**: 전체 멘토링 현황 및 사용자 활동 관리

### 🛠 주요 기술 기능

#### 📹 WebRTC 화상회의
- **실시간 영상/음성 통화**: WebRTC 기반 peer-to-peer 통신
- **WebSocket 시그널링**: 연결 설정을 위한 시그널링 서버
- **화면 공유**: 학습 자료 실시간 공유
- **공동 주석**: 화면 위에 실시간으로 그리고 쓰며 수업진행

#### 💬 실시간 채팅
- **WebSocket 기반**: 즉시 메시지 전달
- **방별 채팅**: 멘토링 방 단위 그룹 채팅
- **메시지 히스토리**: 과거 대화 내용 조회

#### 🤖 AI 학습 지원
- **문제 인식**: 사진으로 찍은 문제 자동 분석
- **유사 문제 생성 또는 추천**: AI를 통한 맞춤형 연습 문제 제공
- **자기주도 학습**: 반복 학습을 통한 실력 향상

#### 🔐 보안 및 인증
- **JWT 토큰**: 안전한 사용자 인증
- **HttpOnly 쿠키**: JWT 토큰을 HttpOnly 쿠키로 저장하여 XSS 공격 방지
- **Role 기반 접근제어**: 역할별 기능 제한
- **Spring Security**: 강화된 보안 체계

#### 📊 실시간 데이터 처리
- **Apache Kafka**: 대용량 메시지 스트리밍
- **Redis**: 고성능 캐싱 및 세션 관리
- **실시간 알림**: 즉시 상태 업데이트

## 🚧 프로젝트 진행상황

### 1. AI 문제 생성 모듈
| 구분 | 내용 |
| ---- | ---- |
| **현재 단계** | 문제 분류 → 문제 생성 → 문제 검증 3-단계 파이프라인 중 **문제 생성 AI** 단계에서 적절한 문제를 반환하지 못함 |
| **원인 분석** | 1) 해설 오류 · 2) 정답 난이도 과도 · 3) 문제 자체 오류 |
| **임시 전략** | **문제 분류 AI**로 DB에서 유사 문제를 찾아 **추천형 학습** MVP 구현 진행 |

### 2. 사용자 인증 방식 개선
| 구분 | 내용 |
| ---- | ---- |
| **변경 내용** | BE: AccessToken JSON 응답 → **HttpOnly 쿠키** 전송<br>FE: SessionStorage 저장 → 쿠키 기반 인증 로직 수정 |
| **진행 상황** | 로컬 환경에서 **CORS 인가 미설정**으로 인증 실패 발생 |
| **임시 대응** | FE 프록시(`/api` prefix)로 동일 오리진 우회 · BE에 `http://localhost:5173` 등 개발 도메인 인가 예정 |

## 🛠 기술스택

| 영역        | 사용 기술                                                      |
|------------|----------------------------------------------------------------|
| Frontend   | React 18, TypeScript 5, Vite 7, Tailwind CSS 3, React Router DOM 7, React Query 5, Zustand 5, Axios 1, React Hook Form 7 |
| Backend    | Java 21, Spring Boot 3, Spring Security, Spring Data JPA, Spring WebSocket, Spring WebFlux, Spring Kafka, JWT, MySQL, SpringDoc OpenAPI 2, Lombok |
| WebSocket  | Spring Boot 3, Java 21 |
| AI         | Python 3.10 |
| Infrastructure & DevOps | Docker, Docker Compose, Jenkins, Redis 7, Apache Kafka, Zookeeper, EC2, S3 |

## 📁 프로젝트 구조

```
S13P11A407/
├── docker-compose.infra.yml          # 인프라 서비스 (Redis, Kafka, Zookeeper) 설정
├── Jenkinsfile                       # CI/CD 파이프라인 설정
├── README.md                         # 프로젝트 문서
├── meali_be/                         # Spring Boot 백엔드 서비스
│   ├── build.gradle                  # Gradle 빌드 설정
│   ├── docker-compose.yml            # 개발환경 Docker 설정
│   ├── docker-compose.prod.yml       # 운영환경 Docker 설정
│   ├── Dockerfile                    # 백엔드 컨테이너 이미지 빌드
│   ├── gradlew                       # Gradle Wrapper
│   ├── settings.gradle               # Gradle 설정
│   └── src/
│       ├── main/
│       │   ├── java/
│       │   │   └── com/example/      # Java 소스 코드
│       │   └── resources/
│       │       ├── application.properties           # 기본 설정
│       │       ├── application-prod.properties      # 운영환경 설정
│       │       ├── application-prob.properties      # 프로브 설정
│       │       └── static/           # 정적 리소스 및 테스트 페이지
│       │           ├── canvasTest.html
│       │           ├── meeting-test.html
│       │           ├── screenshare.html
│       │           └── websocket-test.html
├── meali_fe/                         # React 프론트엔드 서비스
│   └── meali/
│       ├── package.json              # npm 의존성 및 스크립트
│       ├── vite.config.ts            # Vite 빌드 도구 설정
│       ├── tailwind.config.ts        # Tailwind CSS 설정
│       ├── tsconfig.json             # TypeScript 설정
│       ├── eslint.config.js          # ESLint 설정
│       ├── index.html                # 메인 HTML 파일
│       ├── public/                   # 정적 리소스
│       └── src/
│           ├── App.tsx               # 메인 App 컴포넌트
│           ├── main.tsx              # 애플리케이션 진입점
│           ├── api/                  # API 호출 관련 모듈
│           │   ├── admin.ts
│           │   ├── auth.ts
│           │   ├── notice.ts
│           │   ├── room.ts
│           │   └── user.ts
│           ├── components/           # React 컴포넌트
│           │   ├── atoms/            # 기본 UI 컴포넌트
│           │   ├── molecules/        # 복합 UI 컴포넌트
│           │   ├── organisms/        # 복잡한 UI 블록
│           │   └── templates/        # 페이지 템플릿
│           ├── pages/                # 페이지 컴포넌트
│           │   ├── AdminCreateRoomPage.tsx
│           │   ├── AdminMenteePage.tsx
│           │   ├── AdminMentorPage.tsx
│           │   ├── AdminRoomPage.tsx
│           │   ├── AdminSignupPage.tsx
│           │   ├── DashBoradPage.tsx
│           │   ├── LandingPage.tsx
│           │   ├── NoticeFormPage.tsx
│           │   └── NoticeListPage.tsx
│           ├── router/               # 라우팅 설정
│           ├── store/                # 상태 관리
│           ├── hooks/                # 커스텀 훅
│           ├── types/                # TypeScript 타입 정의
│           └── styles/               # 스타일 파일
├── meali_websocket/                  # WebSocket 채팅 서비스
│   └── chat-service/
│       ├── build.gradle              # Gradle 빌드 설정
│       └── src/
│           ├── main/
│           │   ├── java/             # Java 소스 코드
│           │   └── resources/        # 설정 파일
└── 팀원별 디렉터리/                  # 팀원별 README.md
    ├── 나윤빈/
    ├── 문한결/
    ├── 박심인/
    ├── 유병규/
    ├── 이강현/
    └── 주홍대/
```

## 🏗️ 시스템 아키텍처

![시스템 아키텍처](./meali_asset/아키텍처.png)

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

### 🔗 추가 문서 링크
> #### Swagger API 문서 확인
> http://i13a407.p.ssafy.io:8080/swagger-ui/index.html#/
> 
> #### 팀 Notion
> https://www.notion.so/NULL-A407-22a021b19b2b8064bdccfa842274448a
>
> #### 팀 Figma
> https://www.figma.com/design/V8BQWniAAVrapeZ5VEAMdn/%EB%A9%94%EC%95%84%EB%A6%AC?node-id=284-8647&t=r97Y5riCDoQ1oqlH-1