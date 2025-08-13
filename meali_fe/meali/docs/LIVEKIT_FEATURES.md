# LiveKit 화상회의 및 실시간 주석 기능

## 📋 개요

이 프로젝트에는 LiveKit을 기반으로 한 화상회의 및 실시간 주석 기능이 구현되어 있습니다.
StudyRoomPage에서 다음과 같은 기능들을 제공합니다:

- 💻 실시간 화상 회의
- 🖥️ 화면 공유
- ✏️ 실시간 주석 (화면 공유 시)
- 🎤 마이크/카메라 제어
- 📡 다중 참가자 지원

## 🚀 주요 기능

### 1. 화상 회의

- **LocalVideoTrack**: 로컬 참가자의 비디오 스트림
- **RemoteVideoTrack**: 원격 참가자들의 비디오 스트림
- **AudioComponent**: 오디오 스트림 처리
- **동적 그리드 레이아웃**: 참가자 수에 따른 자동 레이아웃 조정

### 2. 화면 공유

- **ScreenShareComponent**: 화면 공유 전용 컴포넌트
- **사이드 패널**: 화면 공유 시 참가자 비디오를 작은 크기로 표시
- **실시간 주석**: 화면 공유 중 캔버스에 그림 그리기 기능

### 3. 실시간 주석 시스템

- **AnnotationCanvas**: HTML5 Canvas 기반 그리기 도구
- **다중 사용자 동시 주석**: 여러 참가자가 동시에 주석 작성 가능
- **실시간 동기화**: LiveKit DataChannel을 통한 즉시 동기화
- **주석 도구**:
  - 색상 선택
  - 선 두께 조절
  - 전체 지우기
  - 마우스/터치 지원

## 🏗️ 아키텍처

### 컴포넌트 구조

```
StudyRoomPage
├── useMeetingRoom (화상회의 상태 관리)
├── useRealtimeAnnotation (주석 데이터 관리)
├── VideoComponent (개별 비디오 스트림)
├── AudioComponent (오디오 스트림)
├── ScreenShareComponent (화면 공유)
└── AnnotationCanvas (주석 캔버스)
```

### 훅 시스템

- **`useMeetingRoom`**: LiveKit Room 연결, 트랙 관리, 미디어 제어
- **`useRealtimeAnnotation`**: 실시간 주석 데이터 송수신 및 상태 관리

### API 레이어

- **`meet.ts`**: LiveKit 관련 API 함수들
- **`livekit-config.ts`**: 환경별 LiveKit 서버 설정

## 🔧 설정 및 사용법

### 1. 환경 설정

LiveKit 서버 설정은 `src/lib/livekit-config.ts`에서 관리됩니다:

```typescript
// 개발 환경
if (window.location.hostname === 'localhost') {
  TOKEN_SERVER_URL = 'http://localhost:6080/';
  LIVEKIT_URL = 'ws://localhost:7880/';
}
// 프로덕션 환경
else {
  TOKEN_SERVER_URL = 'https://' + window.location.hostname + ':6443/';
  LIVEKIT_URL = 'wss://' + window.location.hostname + ':7443/';
}
```

### 2. 의존성

프로젝트에는 다음 의존성이 포함되어 있습니다:

- `livekit-client`: LiveKit 클라이언트 SDK
- `react`: UI 프레임워크
- `tailwindcss`: 스타일링

### 3. 주요 Props 및 인터페이스

#### MeetingRoomOptions

```typescript
interface MeetingRoomOptions {
  roomName: string;
  participantName: string;
}
```

#### DrawingData

```typescript
interface DrawingData {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  lineWidth: number;
  participantId: string;
  timestamp: number;
}
```

## 🎮 사용자 인터페이스

### 컨트롤 버튼

- **📹 카메라 ON/OFF**: 비디오 스트림 토글
- **🎤 마이크 ON/OFF**: 오디오 스트림 토글 (StudyRoomLayout에서 제어)
- **🖥️ 화면 공유**: 화면 공유 시작/중지 (StudyRoomLayout에서 제어)
- **🗑️ 주석 지우기**: 모든 주석 삭제 (화면 공유 시에만 표시)

### 주석 도구 (화면 공유 중)

- **색상 선택기**: 주석 색상 변경
- **선 두께 슬라이더**: 1px ~ 10px
- **지우기 버튼**: 모든 주석 삭제

### 상태 표시

- **연결 중**: 황색 배지
- **주석 데이터 수신 중**: 녹색 배지

## 🔄 데이터 흐름

### 1. 회의실 입장

1. `useRoomParams`에서 roomId 추출
2. `useAuthStore`에서 사용자 정보 확인
3. `joinRoom` 호출하여 LiveKit 서버 연결
4. 로컬 트랙 설정 및 이벤트 리스너 등록

### 2. 화면 공유

1. `toggleScreenShare` 호출
2. `room.localParticipant.setScreenShareEnabled(true)` 실행
3. `onLocalTrackPublished` 이벤트로 화면 공유 트랙 감지
4. UI 레이아웃 자동 변경 (메인 + 사이드 패널)

### 3. 실시간 주석

1. 사용자가 캔버스에 그림 그리기
2. `onDrawingData` 콜백으로 주석 데이터 생성
3. `room.localParticipant.publishData`로 데이터 전송
4. 다른 참가자들이 `dataReceived` 이벤트로 수신
5. 캔버스에 즉시 렌더링

## 🐛 디버깅 및 모니터링

### 로그 출력

- WebSocket 연결 상태
- 주석 데이터 송수신
- 트랙 구독/구독해제 이벤트
- 오류 메시지

### 개발자 도구

브라우저 개발자 도구의 Console 탭에서 실시간 로그를 확인할 수 있습니다.

## 🚨 주의사항

1. **네트워크 환경**: LiveKit은 WebRTC를 사용하므로 방화벽 설정을 확인해야 합니다.
2. **브라우저 권한**: 카메라와 마이크 권한이 필요합니다.
3. **HTTPS 필요**: 프로덕션 환경에서는 HTTPS가 필수입니다.
4. **성능 최적화**: 많은 주석 데이터는 성능에 영향을 줄 수 있으므로 5분마다 자동 정리됩니다.

## 🔮 향후 계획

- [ ] 음성 감지를 통한 발화자 표시
- [ ] 녹화 기능
- [ ] 채팅 기능 통합
- [ ] 주석 히스토리 저장
- [ ] 화면 공유 시 포인터 동기화
