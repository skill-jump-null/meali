package com.example.chatservice.handler;

import com.example.chatservice.service.ChatMessageService;
import com.example.chatservice.service.RoomSubscriptionService;
import com.example.chatservice.service.UserSessionManager;
import com.example.chatservice.service.WebSocketErrorService;
import com.example.chatservice.service.AutoSubscriptionService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class GlobalWebSocketHandler extends TextWebSocketHandler {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final ChatMessageService chatMessageService;
    private final RoomSubscriptionService roomSubscriptionService;
    private final UserSessionManager sessionManager;
    private final WebSocketErrorService errorService;
    private final AutoSubscriptionService autoSubscriptionService;

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String userId = extractUserIdFromPath(session);

        try {
            // 1. 세션 등록
            sessionManager.registerSession(userId, session);

            // 2. 사용자의 모든 방 자동 구독
            autoSubscriptionService.subscribeUserRooms(userId);

            // 3. 연결 성공 메시지 전송
            errorService.sendSuccess(session, "CONNECTION_ESTABLISHED",
                    Map.of("userId", userId, "timestamp", System.currentTimeMillis()));

            log.info("사용자 {} 웹소켓 연결 및 자동 구독 완료", userId);

        } catch (Exception e) {
            log.error("사용자 {} 연결 처리 실패: {}", userId, e.getMessage());
            errorService.sendError(session, "CONNECTION_FAILED", "연결 처리 중 오류가 발생했습니다.");
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String userId = extractUserIdFromPath(session);

        try {
            // 활동 시간 업데이트
            sessionManager.updateLastActivity(userId);

            Map<String, Object> payload = objectMapper.readValue(message.getPayload(), Map.class);
            String messageType = (String) payload.get("type");

            switch (messageType) {
                case "SUBSCRIBE_ROOM":
                    handleSubscribeRoom(session, userId, payload);
                    break;
                case "UNSUBSCRIBE_ROOM":
                    handleUnsubscribeRoom(session, userId, payload);
                    break;
                case "SEND_MESSAGE":
                    chatMessageService.handleSendMessage(userId, payload);
                    break;
                case "HEARTBEAT":
                    handleHeartbeat(session, userId);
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

        try {
            // 1. 모든 방 구독 해제
            roomSubscriptionService.unsubscribeAllRooms(userId);

            // 2. 세션 제거
            sessionManager.removeSession(userId);

            log.info("사용자 {} 웹소켓 연결 해제 및 정리 완료", userId);

        } catch (Exception e) {
            log.error("사용자 {} 연결 해제 처리 실패: {}", userId, e.getMessage());
        }
    }

    private void handleSubscribeRoom(WebSocketSession session, String userId, Map<String, Object> payload) {
        try {
            String roomId = (String) payload.get("roomId");
            if (roomId == null || roomId.trim().isEmpty()) {
                errorService.sendError(session, "INVALID_ROOM_ID", "방 ID가 필요합니다.");
                return;
            }

            roomSubscriptionService.subscribeRoom(userId, roomId);
            errorService.sendSuccess(session, "ROOM_SUBSCRIBED",
                    Map.of("roomId", roomId, "subscriberCount", roomSubscriptionService.getSubscriberCount(roomId)));

        } catch (Exception e) {
            log.error("방 구독 처리 실패: {}", e.getMessage());
            errorService.sendError(session, "SUBSCRIBE_FAILED", "방 구독에 실패했습니다.");
        }
    }

    private void handleUnsubscribeRoom(WebSocketSession session, String userId, Map<String, Object> payload) {
        try {
            String roomId = (String) payload.get("roomId");
            if (roomId == null || roomId.trim().isEmpty()) {
                errorService.sendError(session, "INVALID_ROOM_ID", "방 ID가 필요합니다.");
                return;
            }

            roomSubscriptionService.unsubscribeRoom(userId, roomId);
            errorService.sendSuccess(session, "ROOM_UNSUBSCRIBED",
                    Map.of("roomId", roomId, "subscriberCount", roomSubscriptionService.getSubscriberCount(roomId)));

        } catch (Exception e) {
            log.error("방 구독 해제 처리 실패: {}", e.getMessage());
            errorService.sendError(session, "UNSUBSCRIBE_FAILED", "방 구독 해제에 실패했습니다.");
        }
    }

    private void handleHeartbeat(WebSocketSession session, String userId) {
        try {
            sessionManager.updateLastActivity(userId);
            errorService.sendSuccess(session, "HEARTBEAT_ACK",
                    Map.of("timestamp", System.currentTimeMillis()));

        } catch (Exception e) {
            log.error("하트비트 처리 실패: {}", e.getMessage());
        }
    }

    private String extractUserIdFromPath(WebSocketSession session) {
        String path = session.getUri().getPath();
        return path.substring(path.lastIndexOf('/') + 1);
    }

    /**
     * 특정 사용자에게 메시지 전송
     */
    public boolean sendMessageToUser(String userId, Object message) {
        try {
            WebSocketSession session = sessionManager.getSession(userId);
            if (session != null && session.isOpen()) {
                session.sendMessage(new TextMessage(objectMapper.writeValueAsString(message)));
                return true;
            }
            return false;
        } catch (Exception e) {
            log.error("사용자 {} 메시지 전송 실패: {}", userId, e.getMessage());
            return false;
        }
    }

    /**
     * 방의 모든 구독자에게 메시지 브로드캐스트
     */
    public void broadcastToRoom(String roomId, Object message) {
        try {
            var subscribers = roomSubscriptionService.getUsersInRoom(roomId);
            int successCount = 0;
            int failCount = 0;

            for (String userId : subscribers) {
                if (sendMessageToUser(userId, message)) {
                    successCount++;
                } else {
                    failCount++;
                }
            }

            log.debug("방 {} 브로드캐스트 완료 - 성공: {}, 실패: {}", roomId, successCount, failCount);

        } catch (Exception e) {
            log.error("방 {} 브로드캐스트 실패: {}", roomId, e.getMessage());
        }
    }
}