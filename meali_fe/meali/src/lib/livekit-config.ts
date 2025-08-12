// LiveKit 및 토큰 서버 환경 설정
export interface LiveKitConfig {
  LIVEKIT_URL: string;
  TOKEN_SERVER_URL: string;
}

// 환경별 URL 구성
function configureUrls(): LiveKitConfig {
  const isProduction = import.meta.env.MODE === 'production';

  // 토큰 발급 서버 URL
  const TOKEN_SERVER_URL = isProduction
    ? 'https://i13a407.p.ssafy.io/api/meeting/'
    : `http://${window.location.host}/api/meeting/`;
  // LiveKit URL
  const LIVEKIT_URL = isProduction
    ? 'wss://i13a407.p.ssafy.io/livekit/'
    : `wss://${window.location.host}/livekit/`;

  return {
    LIVEKIT_URL,
    TOKEN_SERVER_URL,
  };
}

export const LIVE_KIT_CONFIG = configureUrls();

// 토큰 생성 함수
export async function getToken(roomName: string, participantName: string): Promise<string> {
  const response = await fetch(LIVE_KIT_CONFIG.TOKEN_SERVER_URL + 'token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ roomName, participantName }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`토큰 생성 실패: HTTP ${response.status} - ${errorText}`);
  }

  const data = await response.json();

  if (!data.token) {
    console.error('토큰이 응답에 없음:', Object.keys(data));
    throw new Error('토큰이 응답에 포함되지 않음');
  }

  return data.token;
}
