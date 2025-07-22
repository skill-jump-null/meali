package com.example.meali.websocket.handler;

import com.example.meali.websocket.dto.ChatMessage;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

@Component
public class ChatWebSocketHandler extends BaseWebSocketHandler {

    @Override
    protected void onConnectionEstablished(WebSocketSession session, String roomId) {
        System.out.println(String.format("[%s] 연결됨 - RoomId: %s, SessionId: %s, 참여자 수: %d",
                getHandlerName(), roomId, session.getId(), getRoomParticipantCount(roomId)));
        
        // 입장 알림 메시지 브로드캐스트 (선택사항)
        // broadcastUserJoinMessage(session, roomId);
    }

    @Override
    protected void handleMessage(WebSocketSession session, TextMessage message, String roomId) throws Exception {
        String payload = message.getPayload();
        
        // Chat 메시지 검증
        ChatMessage chatMessage = objectMapper.readValue(payload, ChatMessage.class);
        
        // 메시지 타입별 처리
        switch (chatMessage.getType()) {
            case "chat_message":
                handleChatMessage(session, chatMessage, roomId);
                break;
            case "chat_typing":
                handleTypingIndicator(session, chatMessage, roomId);
                break;
            case "chat_emoji_reaction":
                handleEmojiReaction(session, chatMessage, roomId);
                break;
            default:
                System.err.println("알 수 없는 Chat 메시지 타입: " + chatMessage.getType());
        }
    }

    @Override
    protected void onConnectionClosed(WebSocketSession session, CloseStatus status, String roomId) {
        System.out.println(String.format("[%s] 연결 해제됨 - RoomId: %s, SessionId: %s, 남은 참여자 수: %d",
                getHandlerName(), roomId, session.getId(), getRoomParticipantCount(roomId)));
        
        // 퇴장 알림 메시지 브로드캐스트 (선택사항)
        // broadcastUserLeaveMessage(session, roomId);
    }

    @Override
    protected void handleError(WebSocketSession session, Throwable error, String roomId) {
        System.err.println(String.format("[%s] 오류 발생 - RoomId: %s, Error: %s",
                getHandlerName(), roomId, error.getMessage()));
    }

    @Override
    protected String getHandlerName() {
        return "CHAT_HANDLER";
    }

    // Chat 전용 메서드들
    private void handleChatMessage(WebSocketSession session, ChatMessage chatMessage, String roomId) {
        System.out.println(String.format("[%s] 채팅 메시지 - RoomId: %s, User: %s, Message: %s",
                getHandlerName(), roomId, chatMessage.getUserId(), chatMessage.getMessage()));
        
        // 같은 방의 다른 모든 세션에 브로드캐스트
        try {
            String messageJson = objectMapper.writeValueAsString(chatMessage);
            broadcastToRoom(roomId, new TextMessage(messageJson), session);
        } catch (Exception e) {
            System.err.println("채팅 메시지 브로드캐스트 실패: " + e.getMessage());
        }
    }
    
    private void handleTypingIndicator(WebSocketSession session, ChatMessage chatMessage, String roomId) {
        // 타이핑 상태 브로드캐스트 (짧은 시간 후 자동 해제)
        try {
            String messageJson = objectMapper.writeValueAsString(chatMessage);
            broadcastToRoom(roomId, new TextMessage(messageJson), session);
        } catch (Exception e) {
            System.err.println("타이핑 상태 브로드캐스트 실패: " + e.getMessage());
        }
    }
    
    private void handleEmojiReaction(WebSocketSession session, ChatMessage chatMessage, String roomId) {
        // 이모지 반응 브로드캐스트
        try {
            String messageJson = objectMapper.writeValueAsString(chatMessage);
            broadcastToRoom(roomId, new TextMessage(messageJson), session);
        } catch (Exception e) {
            System.err.println("이모지 반응 브로드캐스트 실패: " + e.getMessage());
        }
    }
}