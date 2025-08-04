package com.example.chatservice.handler;

import com.example.chatservice.service.ChatMessageService;
import com.example.chatservice.service.RoomSubscriptionService;
import com.example.chatservice.service.WebSocketErrorService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
@RequiredArgsConstructor
@Slf4j
public class GlobalWebSocketHandler extends TextWebSocketHandler {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final ChatMessageService chatMessageService;
    private final RoomSubscriptionService roomSubscriptionService;
    private final WebSocketErrorService errorService;

    // userId -> WebSocketSession 매핑
    private final Map<String, WebSocketSession> userSessions = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String userId = extractUserIdFromPath(session);
        userSessions.put(userId, session);
        log.info("사용자 {} 웹소켓 연결 완료", userId);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String userId = extractUserIdFromPath(session);

        try {
            Map<String, Object> payload = objectMapper.readValue(message.getPayload(), Map.class);
            String messageType = (String) payload.get("type");

            switch (messageType) {
                case "SUBSCRIBE_ROOM":
                    roomSubscriptionService.subscribeRoom(userId, (String) payload.get("roomId"));
                    errorService.sendSuccess(session, "ROOM_SUBSCRIBED", Map.of("roomId", payload.get("roomId")));
                    break;
                case "UNSUBSCRIBE_ROOM":
                    roomSubscriptionService.unsubscribeRoom(userId, (String) payload.get("roomId"));
                    errorService.sendSuccess(session, "ROOM_UNSUBSCRIBED", Map.of("roomId", payload.get("roomId")));
                    break;
                case "SEND_MESSAGE":
                    chatMessageService.handleSendMessage(userId, payload);
                    break;
                default:
                    errorService.sendError(session, "UNKNOWN_MESSAGE_TYPE", "알 수 없는 메시지 타입: " + messageType);
            }
        } catch (Exception e) {
            log.error("메시지 처리 중 오류: {}", e.getMessage());
            errorService.sendError(session, "MESSAGE_PROCESSING_ERROR", "메시지 처리 중 오류가 발생했습니다.");
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        String userId = extractUserIdFromPath(session);
        userSessions.remove(userId);
        roomSubscriptionService.unsubscribeAllRooms(userId);
        log.info("사용자 {} 웹소켓 연결 해제", userId);
    }

    private String extractUserIdFromPath(WebSocketSession session) {
        String path = session.getUri().getPath();
        return path.substring(path.lastIndexOf('/') + 1);
    }

    public WebSocketSession getUserSession(String userId) {
        return userSessions.get(userId);
    }
}