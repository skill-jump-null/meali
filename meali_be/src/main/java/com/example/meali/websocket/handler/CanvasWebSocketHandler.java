package com.example.meali.websocket.handler;

import com.example.meali.websocket.dto.CanvasMessage;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

@Component
public class CanvasWebSocketHandler extends BaseWebSocketHandler {

    @Override
    protected void onConnectionEstablished(WebSocketSession session, String roomId) {
        System.out.println(String.format("[%s] 연결됨 - RoomId: %s, SessionId: %s, 참여자 수: %d",
                getHandlerName(), roomId, session.getId(), getRoomParticipantCount(roomId)));
    }

    @Override
    protected void handleMessage(WebSocketSession session, TextMessage message, String roomId) throws Exception {
        String payload = message.getPayload();
        
        // Canvas 메시지 검증
        CanvasMessage canvasMessage = objectMapper.readValue(payload, CanvasMessage.class);
        
        // 메시지 타입별 처리
        switch (canvasMessage.getType()) {
            case "canvas_draw":
                handleDrawMessage(session, canvasMessage, roomId);
                break;
            case "canvas_clear":
                handleClearMessage(session, canvasMessage, roomId);
                break;
            case "canvas_undo":
                handleUndoMessage(session, canvasMessage, roomId);
                break;
            case "canvas_tool_change":
                handleToolChangeMessage(session, canvasMessage, roomId);
                break;
            default:
                System.err.println("알 수 없는 Canvas 메시지 타입: " + canvasMessage.getType());
        }
    }

    @Override
    protected void onConnectionClosed(WebSocketSession session, CloseStatus status, String roomId) {
        System.out.println(String.format("[%s] 연결 해제됨 - RoomId: %s, SessionId: %s, 남은 참여자 수: %d",
                getHandlerName(), roomId, session.getId(), getRoomParticipantCount(roomId)));
    }

    @Override
    protected void handleError(WebSocketSession session, Throwable error, String roomId) {
        System.err.println(String.format("[%s] 오류 발생 - RoomId: %s, Error: %s",
                getHandlerName(), roomId, error.getMessage()));
    }

    @Override
    protected String getHandlerName() {
        return "CANVAS_HANDLER";
    }

    // Canvas 전용 메서드들
    private void handleDrawMessage(WebSocketSession session, CanvasMessage canvasMessage, String roomId) {
        System.out.println(String.format("[%s] 그리기 데이터 - RoomId: %s, User: %s, 좌표: (%.1f,%.1f)→(%.1f,%.1f)",
                getHandlerName(), roomId, canvasMessage.getUserId(), 
                canvasMessage.getFromX(), canvasMessage.getFromY(),
                canvasMessage.getToX(), canvasMessage.getToY()));
        
        // 최적화된 브로드캐스트 (실시간 성능 중요)
        try {
            String messageJson = objectMapper.writeValueAsString(canvasMessage);
            broadcastToRoom(roomId, new TextMessage(messageJson), session);
        } catch (Exception e) {
            System.err.println("Canvas 그리기 데이터 브로드캐스트 실패: " + e.getMessage());
        }
    }
    
    private void handleClearMessage(WebSocketSession session, CanvasMessage canvasMessage, String roomId) {
        System.out.println(String.format("[%s] Canvas 지우기 - RoomId: %s, User: %s",
                getHandlerName(), roomId, canvasMessage.getUserId()));
        
        try {
            String messageJson = objectMapper.writeValueAsString(canvasMessage);
            broadcastToRoom(roomId, new TextMessage(messageJson), session);
        } catch (Exception e) {
            System.err.println("Canvas 지우기 브로드캐스트 실패: " + e.getMessage());
        }
    }
    
    private void handleUndoMessage(WebSocketSession session, CanvasMessage canvasMessage, String roomId) {
        // 실행 취소 기능
        try {
            String messageJson = objectMapper.writeValueAsString(canvasMessage);
            broadcastToRoom(roomId, new TextMessage(messageJson), session);
        } catch (Exception e) {
            System.err.println("Canvas 실행취소 브로드캐스트 실패: " + e.getMessage());
        }
    }
    
    private void handleToolChangeMessage(WebSocketSession session, CanvasMessage canvasMessage, String roomId) {
        // 도구 변경 알림 (다른 사용자에게 현재 사용 중인 도구 표시)
        try {
            String messageJson = objectMapper.writeValueAsString(canvasMessage);
            broadcastToRoom(roomId, new TextMessage(messageJson), session);
        } catch (Exception e) {
            System.err.println("Canvas 도구변경 브로드캐스트 실패: " + e.getMessage());
        }
    }
}