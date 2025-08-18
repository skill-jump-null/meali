import { useState, useEffect, useRef, useCallback } from 'react';
import { API_CONFIG } from '@/config/api';
import { useAuthStore } from '@/store/authStore';

/**
 * WebSocket 메시지 타입 정의
 */

// 클라이언트에서 서버로 전송하는 메시지 타입
export interface SendMessagePayload {
  type: 'SEND_MESSAGE';
  roomId: string;
  data: {
    content: string;
    originMessageId?: string | null; // 답글인 경우 원본 메시지 ID
  };
}

// 서버에서 클라이언트로 전송하는 채팅 메시지 타입
export interface ChatMessageResponse {
  type: 'CHAT_MESSAGE';
  timestamp: number;
  data: {
    chatMessageId: string;
    senderId: string;
    userName: string;
    profileImage: string;
    content: string;
    createdAt: string;
    roomId: string;
    originMessageId: string;
    originMessageContent: string;
  };
}

// 연결 확인 메시지 타입
export interface ConnectionEstablishedResponse {
  type: 'CONNECTION_ESTABLISHED';
  success: boolean;
  data?: {
    timestamp: number;
    userId: string;
  };
}

// 모든 WebSocket 메시지의 통합 타입
export type WebSocketMessage =
  | SendMessagePayload
  | ChatMessageResponse
  | ConnectionEstablishedResponse;

// WebSocket 연결 상태
export type WebSocketStatus =
  | 'CONNECTING' // 연결 중
  | 'CONNECTED' // 연결됨
  | 'DISCONNECTED' // 연결 해제됨
  | 'RECONNECTING' // 재연결 중
  | 'ERROR'; // 오류

/**
 * useWebSocket 훅의 Props 타입
 */
export interface UseWebSocketProps {
  onMessage?: (message: WebSocketMessage) => void; // 메시지 수신 시 콜백
  onConnect?: () => void; // 연결 성공 시 콜백
  onDisconnect?: () => void; // 연결 해제 시 콜백
  onError?: (error: Event) => void; // 오류 발생 시 콜백
}

/**
 * WebSocket 연결을 관리하는 커스텀 훅
 *
 * 주요 기능:
 * - 사용자 인증 기반 자동 연결/해제
 * - 연결 실패 시 자동 재연결 (최대 10회)
 * - 메시지 송수신
 * - 연결 상태 관리
 */
export const useWebSocket = ({
  onMessage,
  onConnect,
  onDisconnect,
  onError,
}: UseWebSocketProps) => {
  // 상태 관리
  const [status, setStatus] = useState<WebSocketStatus>('DISCONNECTED');
  const [isConnected, setIsConnected] = useState(false);

  // Refs
  const wsRef = useRef<WebSocket | null>(null); // WebSocket 인스턴스
  const reconnectTimeoutRef = useRef<number | null>(null); // 재연결 타이머
  const connectionAttemptRef = useRef<number>(0); // 연결 시도 횟수

  // 사용자 정보 (인증된 사용자만 WebSocket 연결 가능)
  const user = useAuthStore((state) => state.user);

  /**
   * WebSocket 연결 함수
   * 사용자가 로그인된 상태에서만 연결을 시도합니다.
   */
  const connect = useCallback(() => {
    if (!user) {
      return;
    }

    // 중복 연결 방지
    if (wsRef.current) {
      const state = wsRef.current.readyState;
      if (state === WebSocket.CONNECTING || state === WebSocket.OPEN) {
        return;
      }
    }

    // 최대 재연결 시도 횟수 제한
    if (connectionAttemptRef.current >= 5) {
      console.log('WebSocket 최대 재연결 시도 횟수 초과');
      setStatus('ERROR');
      return;
    }

    setStatus('CONNECTING');
    setIsConnected(false);

    // WebSocket 연결 생성 (/ws/chat 엔드포인트)
    const baseUrl = API_CONFIG.WEBSOCKET_URL.replace(/\/$/, '');
    wsRef.current = new WebSocket(baseUrl);

    // 연결 성공 시
    wsRef.current.onopen = () => {
      setStatus('CONNECTED');
      setIsConnected(true);
      connectionAttemptRef.current = 0;
      onConnect?.();
    };

    // 메시지 수신 시
    wsRef.current.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        onMessage?.(message);
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    // 연결 종료 시
    wsRef.current.onclose = (event) => {
      setStatus('DISCONNECTED');
      setIsConnected(false);
      onDisconnect?.();

      // 정상 종료(1000)가 아닌 경우 재연결 시도
      if (event.code !== 1000 && connectionAttemptRef.current < 5) {
        connectionAttemptRef.current += 1;
        const delay = Math.min(10000, 3000 * connectionAttemptRef.current); // 3초, 6초, 9초, 12초, 15초
        console.log(
          `WebSocket 재연결 시도 ${connectionAttemptRef.current}/5 - ${delay}ms 후 재시도`,
        );

        reconnectTimeoutRef.current = window.setTimeout(() => {
          setStatus('RECONNECTING');
          connect();
        }, delay);
      } else if (connectionAttemptRef.current >= 5) {
        console.log('WebSocket 재연결 최대 시도 횟수 초과');
        setStatus('ERROR');
      }
    };

    // 연결 오류 시
    wsRef.current.onerror = (error) => {
      console.error('WebSocket connection error:', error);
      setStatus('ERROR');
      onError?.(error);

      // 연결 오류 시에도 재연결 시도
      if (connectionAttemptRef.current < 5) {
        connectionAttemptRef.current += 1;
        const delay = Math.min(10000, 3000 * connectionAttemptRef.current);
        console.log(
          `WebSocket 오류 후 재연결 시도 ${connectionAttemptRef.current}/5 - ${delay}ms 후 재시도`,
        );

        reconnectTimeoutRef.current = window.setTimeout(() => {
          setStatus('RECONNECTING');
          connect();
        }, delay);
      }
    };
  }, [user]); // 불필요한 의존성 제거로 무한 재생성 방지

  /**
   * WebSocket 연결 해제 함수
   * 재연결 타이머도 함께 정리합니다.
   */
  const disconnect = useCallback(() => {
    // 재연결 타이머 정리
    if (reconnectTimeoutRef.current) {
      window.clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    // WebSocket 연결 종료
    if (wsRef.current) {
      wsRef.current.close();
    }

    wsRef.current = null;
    setStatus('DISCONNECTED');
    setIsConnected(false);
  }, []);

  /**
   * 메시지 전송 함수
   * @param roomId - 채팅방 ID
   * @param content - 메시지 내용
   * @param originMessageId - 답글인 경우 원본 메시지 ID (선택적)
   * @returns 전송 성공 여부
   */
  const sendMessage = useCallback(
    (roomId: string, content: string, originMessageId?: string | null) => {
      // 사용자 정보 확인
      if (!user || !roomId) {
        return false;
      }

      // WebSocket 연결 상태 확인
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        return false;
      }

      const message: SendMessagePayload = {
        type: 'SEND_MESSAGE',
        roomId,
        data: {
          content,
          originMessageId,
        },
      };

      try {
        wsRef.current.send(JSON.stringify(message));
        return true;
      } catch (error) {
        return false;
      }
    },
    [user],
  );

  /**
   * 컴포넌트 마운트/언마운트 시 자동 연결/해제
   * 사용자 정보가 변경될 때마다 재연결
   */
  useEffect(() => {
    let connectionTimeoutId: number | null = null;

    if (user) {
      // 인증 쿠키가 완전히 적용될 시간을 위해 약간의 지연 후 연결
      connectionTimeoutId = window.setTimeout(() => {
        connect();
      }, 500);
    }

    // Cleanup: 컴포넌트 언마운트 시 연결 해제
    return () => {
      if (connectionTimeoutId) {
        clearTimeout(connectionTimeoutId);
      }
      disconnect();
    };
  }, [user?.userId]); // connect, disconnect 제거로 무한 루프 방지

  // 쿠키 기반 인증이므로 토큰 변경 재연결 로직 제거

  /**
   * 훅에서 반환하는 객체
   */
  return {
    status, // 현재 연결 상태
    isConnected, // 연결 여부 (boolean)
    connect, // 수동 연결 함수
    disconnect, // 수동 해제 함수
    sendMessage, // 메시지 전송 함수
    resetConnectionAttempts: () => {
      // 연결 시도 횟수 초기화
      connectionAttemptRef.current = 0;
    },
  };
};
