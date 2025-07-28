package com.example.meali.chat.handler;

import com.example.meali.chat.dto.ChatWebSocketMessage;
import com.example.meali.chat.dto.request.SendChatMessageRequest;
import com.example.meali.chat.dto.response.ChatMessageResponse;
import com.example.meali.chat.service.ChatService;
import com.example.meali.common.security.JwtTokenProvider;
import com.example.meali.websocket.BaseWebSocketHandler;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

import java.io.IOException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
@RequiredArgsConstructor
@Slf4j
public class ChatWebSocketHandler extends BaseWebSocketHandler {

    private final ChatService chatService;
    // 사용자별 현재 탭 상태 저장
    private final Map<String, String> userCurrentTab = new ConcurrentHashMap<>();
    private final JwtTokenProvider jwtTokenProvider;

    @Override
    protected void onConnectionEstablished(WebSocketSession session, String roomId) {
        String userId = getUserIdFromSession(session);
        // 기본 탭을 'notice'로 설정
        userCurrentTab.put(userId, "notice");
        log.info("사용자 {} 방 {} 입장", userId, roomId);
    }

    @Override
    protected void handleMessage(WebSocketSession session, TextMessage message, String roomId) throws Exception {
        String userId = getUserIdFromSession(session);
        ChatWebSocketMessage socketMessage = objectMapper.readValue(message.getPayload(), ChatWebSocketMessage.class);

        switch (socketMessage.getType()) {
            case "SEND_MESSAGE":
                handleSendMessage(roomId, userId, socketMessage);
                break;
            case "TAB_CHANGE":
                handleTabChange(userId, socketMessage);
                break;
        }
    }

    private void handleSendMessage(String roomId, String userId, ChatWebSocketMessage message) {
        try {
            // 메시지 저장 및 응답 생성 (기존 ChatService 활용)
            SendChatMessageRequest request = objectMapper.convertValue(message.getData(), SendChatMessageRequest.class);
            ChatMessageResponse savedMessage = chatService.sendMessage(roomId, userId, request);

        } catch (Exception e) {
            log.error("메시지 전송 실패: {}", e.getMessage());
            sendErrorMessage(getUserSession(userId), "메시지 전송에 실패했습니다.");
        }
    }

    private void handleTabChange(String userId, ChatWebSocketMessage message) {
        Map<String, String> tabData = (Map<String, String>) message.getData();
        String newTab = tabData.get("currentTab");
        userCurrentTab.put(userId, newTab);

        // 채팅 탭으로 이동 시 읽음 상태 업데이트는 클라이언트에서 REST API 호출
        log.debug("사용자 {} 탭 변경: {}", userId, newTab);
    }

    public void broadcastChatMessage(String roomId, ChatMessageResponse messageResponse, String senderId) {
        // 디버깅 로그 추가
        log.info("broadcastChatMessage - roomId: {}, senderId: {}", roomId, senderId);
        Set<WebSocketSession> sessions = roomSessions.get(roomId);
        if (sessions == null) return;
        log.info("세션 수: {}", sessions.size());

        for (WebSocketSession session : sessions) {
            String userId = getUserIdFromSession(session);
            if (userId.equals(senderId)) continue;

            String currentTab = userCurrentTab.getOrDefault(userId, "notice");
            log.info("userId: {}, currentTab: {}, 발신자와 같음: {}", userId, currentTab, userId.equals(senderId));

            try {
                if ("chat".equals(currentTab)) {
                    ChatWebSocketMessage chatMessage = ChatWebSocketMessage.chatMessage(messageResponse, userId, roomId);
                    session.sendMessage(new TextMessage(objectMapper.writeValueAsString(chatMessage)));
                } else {
                    ChatWebSocketMessage notification = ChatWebSocketMessage.chatNotification(roomId, messageResponse.getContent(), userId);
                    session.sendMessage(new TextMessage(objectMapper.writeValueAsString(notification)));
                }
            } catch (IOException e) {
                log.error("메시지 전송 실패 to user {}: {}", userId, e.getMessage());
                sessions.remove(session);
            }
        }
    }

    private String getUserIdFromSession(WebSocketSession session) {
        // 임시 테스트용
        try {
            // WebSocket 헤더에서 Authorization 토큰 추출
            String authHeader = session.getHandshakeHeaders().getFirst("Authorization");
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                return jwtTokenProvider.getUserIdFromToken(token);
            }

            // 쿼리 파라미터에서 토큰 추출 (예비 방법)
            String query = session.getUri().getQuery();
            if (query != null && query.contains("userId=")) {
                String userId = query.substring(query.indexOf("userId=") + 7);
                return userId;
            }

            // 세션 attributes에서 추출 (임시 방법)
            Object userId = session.getAttributes().get("userId");
            if (userId != null) {
                return userId.toString();
            }

            throw new RuntimeException("인증 정보를 찾을 수 없습니다.");

        } catch (Exception e) {
            log.error("사용자 ID 추출 실패: {}", e.getMessage());
            return "anonymous"; // 또는 예외 처리
        }
    }

    private WebSocketSession getUserSession(String userId) {
        // userId로 세션 찾기 (필요시 구현)
        return null;
    }

    private void sendErrorMessage(WebSocketSession session, String errorMessage) {
        try {
            ChatWebSocketMessage errorMsg = ChatWebSocketMessage.builder()
                    .type("ERROR")
                    .data(Map.of("message", errorMessage))
                    .build();
            session.sendMessage(new TextMessage(objectMapper.writeValueAsString(errorMsg)));
        } catch (IOException e) {
            log.error("에러 메시지 전송 실패: {}", e.getMessage());
        }
    }

    @Override
    protected void onConnectionClosed(WebSocketSession session, CloseStatus status, String roomId) {
        String userId = getUserIdFromSession(session);
        userCurrentTab.remove(userId);
        log.info("사용자 {} 방 {} 퇴장", userId, roomId);
    }

    @Override
    protected void handleError(WebSocketSession session, Throwable error, String roomId) {
        log.error("WebSocket 에러 in room {}: {}", roomId, error.getMessage());
    }

    @Override
    protected String getHandlerName() {
        return "ChatWebSocketHandler";
    }
}