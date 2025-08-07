import { useState, useEffect, useRef, useCallback } from 'react';
import { API_CONFIG } from '@/config/api';
import { useAuthStore } from '@/store/authStore';

// WebSocket 메시지 타입 정의
export interface WebSocketMessage {
  type: 'CHAT' | 'JOIN' | 'LEAVE' | 'ERROR';
  roomId: string;
  senderId: string;
  senderName: string;
  content?: string;
  timestamp: string;
  messageId?: string;
  replyTo?: {
    messageId: string;
    senderName: string;
    content: string;
  };
}

// WebSocket 연결 상태
export type WebSocketStatus = 'CONNECTING' | 'CONNECTED' | 'DISCONNECTED' | 'RECONNECTING' | 'ERROR';

export interface UseWebSocketProps {
  roomId: string;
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
  const user = useAuthStore((state) => state.user);

  // WebSocket 연결 함수
  const connect = useCallback(() => {
    if (!user || !roomId) {
      console.warn('User or roomId is missing');
      return;
    }

    // 모크 모드 체크
    if (API_CONFIG.USE_MOCK_WEBSOCKET) {
      console.log('Using mock WebSocket mode for development');
      setStatus('CONNECTED');
      setIsConnected(true);
      onConnect?.();
      return;
    }

    // 이미 연결 중이거나 연결되어 있으면 중복 연결 방지
    if (wsRef.current && (wsRef.current.readyState === WebSocket.CONNECTING || wsRef.current.readyState === WebSocket.OPEN)) {
      console.log('WebSocket is already connecting or connected');
      return;
    }

    try {
      setStatus('CONNECTING');
      setIsConnected(false);
      
      // WebSocket URL에 쿼리 파라미터로 사용자 정보 전달
      const wsUrl = `${API_CONFIG.WEBSOCKET_URL}?roomId=${roomId}&userId=${user.userId}&userName=${encodeURIComponent(user.name)}`;
      
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log(`WebSocket connected to room: ${roomId}`);
        setStatus('CONNECTED');
        setIsConnected(true);
        
        // 방 입장 메시지 전송
        const joinMessage: WebSocketMessage = {
          type: 'JOIN',
          roomId,
          senderId: user.userId,
          senderName: user.name,
          timestamp: new Date().toISOString(),
        };
        
        wsRef.current?.send(JSON.stringify(joinMessage));
        onConnect?.();
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          console.log('Received message:', message);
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
        
        // 자동 재연결 (5초 후)
        reconnectTimeoutRef.current = window.setTimeout(() => {
          console.log('Attempting to reconnect...');
          setStatus('RECONNECTING');
          connect();
        }, 5000);
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setStatus('ERROR');
        onError?.(error);
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setStatus('ERROR');
    }
  }, [roomId, user, onMessage, onConnect, onDisconnect, onError]);

  // WebSocket 연결 해제 함수
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      window.clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current && user) {
      // 방 나가기 메시지 전송
      const leaveMessage: WebSocketMessage = {
        type: 'LEAVE',
        roomId,
        senderId: user.userId,
        senderName: user.name,
        timestamp: new Date().toISOString(),
      };
      
      wsRef.current.send(JSON.stringify(leaveMessage));
      wsRef.current.close();
    }
    
    wsRef.current = null;
    setStatus('DISCONNECTED');
    setIsConnected(false);
  }, [roomId, user]);

  // 메시지 전송 함수
  const sendMessage = useCallback((content: string, replyTo?: { messageId: string; senderName: string; content: string }) => {
    if (!user) {
      console.warn('User information is missing');
      return false;
    }

    // 모크 모드에서는 즉시 에코 메시지 생성
    if (API_CONFIG.USE_MOCK_WEBSOCKET) {
      if (isConnected) {
        const mockMessage: WebSocketMessage = {
          type: 'CHAT',
          roomId,
          senderId: user.userId,
          senderName: user.name,
          content,
          timestamp: new Date().toISOString(),
          messageId: `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          replyTo,
        };
        
        // 약간의 지연 후 메시지 처리 (실제 네트워크 지연 시뮬레이션)
        setTimeout(() => {
          onMessage?.(mockMessage);
        }, 100);
        
        console.log('Mock message sent:', mockMessage);
        return true;
      }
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

    const message: WebSocketMessage = {
      type: 'CHAT',
      roomId,
      senderId: user.userId,
      senderName: user.name,
      content,
      timestamp: new Date().toISOString(),
      messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      replyTo,
    };

    try {
      wsRef.current.send(JSON.stringify(message));
      console.log('Message sent:', message);
      return true;
    } catch (error) {
      console.error('Failed to send message:', error);
      return false;
    }
  }, [roomId, user, isConnected, onMessage]);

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
  };
};
