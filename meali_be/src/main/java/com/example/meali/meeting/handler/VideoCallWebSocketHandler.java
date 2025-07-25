package com.example.meali.meeting.handler;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import com.example.meali.websocket.BaseWebSocketHandler;

@Slf4j
@Component
public class VideoCallWebSocketHandler extends BaseWebSocketHandler {
    @Override
    protected void onConnectionEstablished(WebSocketSession session, String roomId) {
        log.info("[VIDEO_CALL] 연결됨 - RoomId: {}, SessionId: {}", roomId, session.getId());
    }
    @Override
    protected void handleMessage(WebSocketSession session, TextMessage message, String roomId) throws Exception {
        broadcastToRoom(roomId, message, session);
        log.info("[VIDEO_CALL] 메시지 브로드캐스트 - RoomId: {}, SessionId: {}, Payload: {}", roomId, session.getId(), message.getPayload());
    }
    @Override
    protected void onConnectionClosed(WebSocketSession session, CloseStatus status, String roomId) {
        log.info("[VIDEO_CALL] 연결 해제 - RoomId: {}, SessionId: {}", roomId, session.getId());
    }
    @Override
    protected void handleError(WebSocketSession session, Throwable error, String roomId) {
        log.error("[VIDEO_CALL] 오류 - RoomId: {}, SessionId: {}, Error: {}", roomId, session.getId(), error.getMessage(), error);
    }
    @Override
    protected String getHandlerName() {
        return "VIDEO_CALL_HANDLER";
    }
} 