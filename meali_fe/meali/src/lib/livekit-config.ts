// LiveKit 및 토큰 서버 환경 설정
export interface LiveKitConfig {
  LIVEKIT_URL: string;
  TOKEN_SERVER_URL: string;
}

// 환경별 URL 구성
function configureUrls(): LiveKitConfig {
  let TOKEN_SERVER_URL = '';
  let LIVEKIT_URL = '';

  if (!TOKEN_SERVER_URL) {
    if (window.location.hostname === 'localhost') {
      TOKEN_SERVER_URL = 'http://localhost:6080/';
    } else {
      TOKEN_SERVER_URL = 'https://' + window.location.hostname + ':6443/';
    }
  }

  if (!LIVEKIT_URL) {
    if (window.location.hostname === 'localhost') {
      LIVEKIT_URL = 'ws://localhost:7880/';
    } else {
      LIVEKIT_URL = 'wss://' + window.location.hostname + ':7443/';
    }
  }

  return {
    LIVEKIT_URL,
    TOKEN_SERVER_URL,
  };
}

// 전역 설정 객체
export const LIVE_KIT_CONFIG = configureUrls();

// 토큰 요청 함수
export async function getToken(roomName: string, participantName: string): Promise<string> {
  const response = await fetch(LIVE_KIT_CONFIG.TOKEN_SERVER_URL + 'token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      roomName: roomName,
      participantName: participantName,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`토큰 생성 실패: ${error.errorMessage}`);
  }

  const data = await response.json();
  return data.token;
}
