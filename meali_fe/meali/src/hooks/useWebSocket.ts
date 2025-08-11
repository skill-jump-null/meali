import { useState, useEffect, useRef, useCallback } from 'react';
import { API_CONFIG } from '@/config/api';
import { useAuthStore } from '@/store/authStore';

// 송신 메시지 타입 정의 (SEND_MESSAGE)
export interface SendMessagePayload {
  type: 'SEND_MESSAGE';
  roomId: string;
  data: {
    content: string;
    originMessageId?: string | null;
  };
}

// 수신 메시지 타입 정의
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

export interface ConnectionEstablishedResponse {
  type: 'CONNECTION_ESTABLISHED';
  success: boolean;
  data?: {
    timestamp: number;
    userId: string;
  };
}

// 통합 WebSocket 메시지 타입
export type WebSocketMessage =
  | SendMessagePayload
  | ChatMessageResponse
  | ConnectionEstablishedResponse;

// WebSocket 연결 상태
export type WebSocketStatus =
  | 'CONNECTING'
  | 'CONNECTED'
  | 'DISCONNECTED'
  | 'RECONNECTING'
  | 'ERROR';

export interface UseWebSocketProps {
  roomId?: string; // 선택적으로 변경 (로그인 후 바로 연결)
  onMessage?: (message: WebSocketMessage) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Event) => void;
}

export const useWebSocket = ({
  roomId,
  onMessage,
  onConnect,
  onDisconnect,
  onError,
}: UseWebSocketProps) => {
  const [status, setStatus] = useState<WebSocketStatus>('DISCONNECTED');
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const connectionAttemptRef = useRef<number>(0); // 연결 시도 횟수 추적
  const user = useAuthStore((state) => state.user);

  // WebSocket 연결 함수 (로그인 후 바로 연결)
  const connect = useCallback(
    (useFallback = false) => {
      if (!user) {
        console.warn('User is missing - cannot connect to WebSocket');
        return;
      }

      // 이미 연결 중이거나 연결되어 있으면 중복 연결 방지
      if (
        wsRef.current &&
        (wsRef.current.readyState === WebSocket.CONNECTING ||
          wsRef.current.readyState === WebSocket.OPEN)
      ) {
        console.log('WebSocket is already connecting or connected');
        return;
      }

      try {
        setStatus('CONNECTING');
        setIsConnected(false);

        // 기본 URL 또는 fallback URL 선택
        const wsUrl = API_CONFIG.WEBSOCKET_URL;
        console.log(
          `Attempting WebSocket connection to: ${wsUrl} (attempt ${connectionAttemptRef.current + 1})`,
        );

        wsRef.current = new WebSocket(wsUrl);

        wsRef.current.onopen = () => {
          console.log('WebSocket connected successfully to:', wsUrl);
          setStatus('CONNECTED');
          setIsConnected(true);
          connectionAttemptRef.current = 0; // 성공 시 카운터 리셋
          onConnect?.();
        };

        wsRef.current.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            console.log('Received message:', message);

            // CONNECTION_ESTABLISHED 메시지 처리
            if (message.type === 'CONNECTION_ESTABLISHED') {
              if (message.success) {
                console.log('WebSocket connection established successfully:', message.data);
                setStatus('CONNECTED');
              } else {
                console.error('WebSocket connection failed:', message.data);
                setStatus('ERROR');
              }
            }

            onMessage?.(message);
          } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
          }
        };

        wsRef.current.onclose = () => {
          console.log('WebSocket disconnected');
          setStatus('DISCONNECTED');
          setIsConnected(false);
          onDisconnect?.();

          // 연결 시도 횟수 증가
          connectionAttemptRef.current += 1;

          // 자동 재연결 (5초 후)
          reconnectTimeoutRef.current = window.setTimeout(() => {
            console.log(`Attempting to reconnect... (attempt ${connectionAttemptRef.current})`);
            setStatus('RECONNECTING');

            // 첫 번째 시도는 기본 URL, 두 번째 시도부터는 fallback URL 사용
            const useFallback = connectionAttemptRef.current > 1;
            if (useFallback) {
              console.log('Trying fallback WebSocket URL...');
            }
            connect(useFallback);
          }, 5000);
        };

        wsRef.current.onerror = (error) => {
          console.error('WebSocket error:', error);
          console.error('WebSocket URL:', wsRef.current?.url);
          console.error('WebSocket readyState:', wsRef.current?.readyState);

          // WebSocket 상태 코드 설명
          if (wsRef.current?.readyState === WebSocket.CLOSED) {
            console.error('WebSocket is closed. This may be due to:');
            console.error('1. Server not running');
            console.error('2. Network connectivity issues');
            console.error('3. CORS or SSL/TLS certificate issues');
            console.error('4. Firewall blocking the connection');

            // fallback URL 시도 제안
            if (!wsRef.current?.url.includes('localhost')) {
              console.error('5. Consider trying fallback URL (localhost:8082)');
            }
          }

          setStatus('ERROR');
          onError?.(error);
        };
      } catch (error) {
        console.error('Failed to create WebSocket connection:', error);
        setStatus('ERROR');
      }
    },
    [roomId, user, onMessage, onConnect, onDisconnect, onError],
  );

  // WebSocket 연결 해제 함수
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      window.clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close();
    }

    wsRef.current = null;
    setStatus('DISCONNECTED');
    setIsConnected(false);
  }, [roomId, user]);

  // 메시지 전송 함수 (새로운 API 명세에 맞게 수정)
  const sendMessage = useCallback(
    (content: string, originMessageId?: string | null) => {
      if (!user) {
        console.warn('User information is missing');
        return false;
      }

      if (!roomId) {
        console.warn('Room ID is missing');
        return false;
      }

      // WebSocket 연결 상태를 더 엄격하게 체크
      if (!wsRef.current) {
        console.warn('WebSocket is not initialized');
        return false;
      }

      if (wsRef.current.readyState === WebSocket.CONNECTING) {
        console.warn('WebSocket is still connecting. Please wait...');
        return false;
      }

      if (wsRef.current.readyState !== WebSocket.OPEN) {
        console.warn('WebSocket is not connected. Current state:', wsRef.current.readyState);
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
        console.log('Message sent:', message);
        return true;
      } catch (error) {
        console.error('Failed to send message:', error);
        return false;
      }
    },
    [roomId, user, isConnected],
  );

  // 컴포넌트 마운트 시 연결, 언마운트 시 해제
  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  // roomId 변경 시 재연결
  useEffect(() => {
    if (roomId && user) {
      disconnect();
      connect();
    }
  }, [roomId, user?.userId]);

  return {
    status,
    isConnected,
    connect,
    disconnect,
    sendMessage,
    // fallback URL로 수동 연결 시도
    connectWithFallback: () => connect(true),
    // 연결 시도 횟수 리셋
    resetConnectionAttempts: () => {
      connectionAttemptRef.current = 0;
    },
  };
};
