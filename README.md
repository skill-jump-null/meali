S13P11A407
│  docker-compose.infra.yml         # 인프라 Docker Compose 설정
│  Jenkinsfile                      # CI/CD 파이프라인 설정
│  README.md                        # 프로젝트 문서
│
├─exec                              # 실행 관련 문서
│      start.md
│
├─meali_asset                       # 프로젝트 자료 (이미지 등)
│      아키텍처.png
│
├─meali_be                          # Spring Boot 백엔드
│  │  build.gradle                  # Gradle 빌드 설정
│  │  docker-compose.prod.yml       # 운영환경 Docker Compose
│  │  docker-compose.yml            # 개발환경 Docker Compose
│  │  Dockerfile                    # Docker 이미지 빌드 설정
│  │  gradlew, gradlew.bat         # Gradle Wrapper
│  │  README_PROBLEM.md            # 문제 관련 문서
│  │  settings.gradle              # Gradle 프로젝트 설정
│  │
│  └─src/main
│      ├─java/com/example/meali
│      │  │  MealiApplication.java  # Spring Boot 메인 클래스
│      │  │
│      │  ├─chat                    # 채팅 기능 (Controller, DTO, Entity, Repository, Service)
│      │  │  ├─controller, ├─dto/{request, response}, ├─entity, ├─repository, └─service
│      │  │
│      │  ├─common                  # 공통 설정 및 유틸리티
│      │  │  ├─config              # 설정 클래스들 (OpenAPI, Redis, S3, Security, Web 등)
│      │  │  ├─dto                 # 공통 DTO (페이징, 응답 등)
│      │  │  ├─entity              # 베이스 엔티티
│      │  │  ├─exception           # 예외 처리
│      │  │  ├─initailizer         # 초기 데이터 생성
│      │  │  ├─response            # API 응답 형식
│      │  │  ├─security            # JWT 인증/보안
│      │  │  └─validation          # 유효성 검증
│      │  │
│      │  ├─meeting                # 화상회의 기능
│      │  │  └─controller
│      │  │
│      │  ├─mentor                 # 멘토 관리 (Controller, DTO, Service)
│      │  │  ├─controller, ├─dto/response, └─service
│      │  │
│      │  ├─notice                 # 공지사항 (Controller, DTO, Entity, Repository, Service)
│      │  │  ├─controller, ├─dto/{request, response}, ├─entity, ├─repository, └─service
│      │  │
│      │  ├─problem                # 문제/과제 관리 (Controller, DTO, Entity, Repository, Service)
│      │  │  ├─controller, ├─dto/{request, response}, ├─entity, ├─Repository, └─service
│      │  │
│      │  ├─room                   # 스터디룸 관리 (Controller, DTO, Entity, Repository, Service)
│      │  │  ├─controller, ├─dto/response, ├─entity, ├─repository, └─service
│      │  │
│      │  └─user                   # 사용자 관리 (Controller, DTO, Entity, Repository, Service)
│      │      ├─controller         # Admin, Auth, User 컨트롤러
│      │      ├─dto/{request/{admin, auth, profile}, response/{admin, auth, profile}}
│      │      ├─entity             # User, Teacher, Parent, RefreshToken 엔티티
│      │      ├─repository         # 사용자 관련 레포지토리
│      │      └─service            # 사용자 관련 서비스
│      │
│      └─resources                 # 설정 파일 및 정적 리소스
│          │  application*.properties  # Spring 설정
│          └─static                # 정적 파일 (HTML 등)
│
├─meali_fe                         # React 프론트엔드
│  └─meali
│      │  Dockerfile, package.json, tsconfig.json, vite.config.ts 등 # 프론트엔드 설정 파일들
│      │
│      ├─docs                      # 문서
│      ├─public                    # 정적 자원 (favicon 등)
│      └─src
│          ├─api                   # API 호출 함수들
│          ├─components            # React 컴포넌트
│          │  ├─atoms              # 기본 UI 컴포넌트
│          │  ├─molecules          # 조합된 UI 컴포넌트
│          │  ├─organisms          # 복잡한 UI 컴포넌트
│          │  └─templates          # 레이아웃 템플릿
│          ├─config                # 설정
│          ├─hooks                 # Custom React Hooks
│          ├─pages                 # 페이지 컴포넌트들
│          ├─router                # 라우팅 설정
│          ├─store                 # 상태 관리
│          ├─styles                # CSS 스타일
│          └─types                 # TypeScript 타입 정의 (빈 폴더)
│
├─meali_python                     # Python AI 서비스
│  │  app.py, config.py, requirements.txt, Dockerfile 등  # Python 앱 설정 및 실행 파일
│  │  *_test.png                   # 테스트 이미지들
│  │  초중고 수학 교과과정.xlsx    # 교과과정 데이터
│  │
│  └─services                      # AI 서비스 모듈들 (영어, 한국어, 수학)
│
├─meali_websocket                  # WebSocket 채팅 서비스
│  └─chat-service
│      │  Dockerfile               # Docker 설정
│      └─src/main
│          ├─java/com/example/chatservice
│          │  │  ChatServiceApplication.java  # 채팅 서비스 메인
│          │  ├─config             # Kafka, Redis, WebSocket 설정
│          │  ├─handler            # WebSocket 핸들러
│          │  ├─security           # JWT 토큰 제공자
│          │  └─service            # 채팅 관련 서비스들
│          └─resources             # 설정 파일 (application.yml)
│
└─개발자 개인 폴더들               # 나윤빈, 문한결, 박심인, 유병규, 이강현, 주홍대 (빈 폴더들)