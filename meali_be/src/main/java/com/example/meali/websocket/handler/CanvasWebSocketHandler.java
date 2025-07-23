package com.example.meali.websocket.handler;

import com.example.meali.websocket.dto.CanvasMessage;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
public class CanvasWebSocketHandler extends BaseWebSocketHandler {

    @Override
    protected void onConnectionEstablished(WebSocketSession session, String roomId) {
        System.out.printf("[%s] 연결됨 - RoomId: %s, SessionId: %s, 참여자 수: %d%n",
                getHandlerName(), roomId, session.getId(), getRoomParticipantCount(roomId));

        // 새로운 참여자에게 환영 메시지 전송
        sendWelcomeMessage(session, roomId);
    }

    @Override
    protected void handleMessage(WebSocketSession session, TextMessage message, String roomId) throws Exception {
        String payload = message.getPayload();

        try {
            // Canvas 메시지 검증
            CanvasMessage canvasMessage = objectMapper.readValue(payload, CanvasMessage.class);

            // 메시지 유효성 검사
            if (!isValidCanvasMessage(canvasMessage)) {
                sendErrorMessage(session, "Invalid canvas message format");
                return;
            }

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
                case "canvas_ping": // 연결 확인용
                    handlePingMessage(session, canvasMessage, roomId);
                    break;
                default:
                    System.err.println("알 수 없는 Canvas 메시지 타입: " + canvasMessage.getType());
                    sendErrorMessage(session, "Unknown message type: " + canvasMessage.getType());
            }
        } catch (Exception e) {
            System.err.println("Canvas 메시지 처리 오류: " + e.getMessage());
            sendErrorMessage(session, "Message processing error: " + e.getMessage());
        }
    }

    @Override
    protected void onConnectionClosed(WebSocketSession session, CloseStatus status, String roomId) {
        System.out.printf("[%s] 연결 해제됨 - RoomId: %s, SessionId: %s, 남은 참여자 수: %d%n",
                getHandlerName(), roomId, session.getId(), getRoomParticipantCount(roomId));

        // 다른 참여자들에게 사용자 퇴장 알림
        broadcastUserLeftMessage(roomId, session.getId());
    }

    @Override
    protected void handleError(WebSocketSession session, Throwable error, String roomId) {
        System.err.printf("[%s] 오류 발생 - RoomId: %s, SessionId: %s, Error: %s%n",
                getHandlerName(), roomId, session.getId(), error.getMessage());
    }

    @Override
    protected String getHandlerName() {
        return "CANVAS_HANDLER";
    }

    // Canvas 전용 메서드들
    private void handleDrawMessage(WebSocketSession session, CanvasMessage canvasMessage, String roomId) {
        System.out.printf("[%s] 그리기 데이터 - RoomId: %s, User: %s, Tool: %s, 좌표: (%.1f,%.1f)→(%.1f,%.1f)%n",
                getHandlerName(), roomId, canvasMessage.getUserId(), canvasMessage.getTool(),
                canvasMessage.getFromX(), canvasMessage.getFromY(),
                canvasMessage.getToX(), canvasMessage.getToY());

        broadcastCanvasMessage(canvasMessage, roomId, session);
    }

    private void handleClearMessage(WebSocketSession session, CanvasMessage canvasMessage, String roomId) {
        System.out.printf("[%s] Canvas 지우기 - RoomId: %s, User: %s%n",
                getHandlerName(), roomId, canvasMessage.getUserId());

        broadcastCanvasMessage(canvasMessage, roomId, session);
    }

    private void handleUndoMessage(WebSocketSession session, CanvasMessage canvasMessage, String roomId) {
        System.out.printf("[%s] Canvas 실행취소 - RoomId: %s, User: %s%n",
                getHandlerName(), roomId, canvasMessage.getUserId());

        broadcastCanvasMessage(canvasMessage, roomId, session);
    }

    private void handleToolChangeMessage(WebSocketSession session, CanvasMessage canvasMessage, String roomId) {
        System.out.printf("[%s] 도구 변경 - RoomId: %s, User: %s, Tool: %s%n",
                getHandlerName(), roomId, canvasMessage.getUserId(), canvasMessage.getTool());

        broadcastCanvasMessage(canvasMessage, roomId, session);
    }

    private void handlePingMessage(WebSocketSession session, CanvasMessage canvasMessage, String roomId) {
        // Pong 응답 전송
        CanvasMessage pong = new CanvasMessage();
        pong.setType("canvas_pong");
        pong.setUserId("system");
        sendMessageToSession(session, pong);
    }

    // 유틸리티 메서드들
    private boolean isValidCanvasMessage(CanvasMessage message) {
        if (message.getType() == null || message.getUserId() == null) {
            return false;
        }

        // 그리기 메시지의 경우 좌표 정보 필요
        if ("canvas_draw".equals(message.getType())) {
            return message.getFromX() != null && message.getFromY() != null
                    && message.getToX() != null && message.getToY() != null;
        }

        return true;
    }

    private void broadcastCanvasMessage(CanvasMessage message, String roomId, WebSocketSession sender) {
        try {
            String messageJson = objectMapper.writeValueAsString(message);
            broadcastToRoom(roomId, new TextMessage(messageJson), sender);
        } catch (Exception e) {
            System.err.println("Canvas 메시지 브로드캐스트 실패: " + e.getMessage());
        }
    }

    private void sendMessageToSession(WebSocketSession session, CanvasMessage message) {
        try {
            String messageJson = objectMapper.writeValueAsString(message);
            session.sendMessage(new TextMessage(messageJson));
        } catch (Exception e) {
            System.err.println("세션에 메시지 전송 실패: " + e.getMessage());
        }
    }

    private void sendWelcomeMessage(WebSocketSession session, String roomId) {
        CanvasMessage welcome = new CanvasMessage();
        welcome.setType("canvas_welcome");
        welcome.setUserId("system");
        sendMessageToSession(session, welcome);
    }

    private void sendErrorMessage(WebSocketSession session, String errorMessage) {
        CanvasMessage error = new CanvasMessage();
        error.setType("canvas_error");
        error.setUserId("system");
        sendMessageToSession(session, error);
    }

    private void broadcastUserLeftMessage(String roomId, String sessionId) {
        CanvasMessage userLeft = new CanvasMessage();
        userLeft.setType("canvas_user_left");
        userLeft.setUserId("system");
        broadcastCanvasMessage(userLeft, roomId, null);
    }

    // 추가 공개 메서드들 (Controller에서 사용)
    public boolean isRoomActive(String roomId) {
        return roomSessions.containsKey(roomId) && !roomSessions.get(roomId).isEmpty();
    }

    public void clearRoom(String roomId) {
        if (roomSessions.containsKey(roomId)) {
            CanvasMessage clearMessage = new CanvasMessage();
            clearMessage.setType("canvas_clear");
            clearMessage.setUserId("system");
            broadcastCanvasMessage(clearMessage, roomId, null);
        }
    }

    public List<String> getActiveRooms() {
        return roomSessions.entrySet().stream()
                .filter(entry -> !entry.getValue().isEmpty())
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());
    }
}