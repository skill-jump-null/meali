package com.example.meali.chat.dto;

import com.example.meali.chat.dto.response.ChatMessageResponse;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatWebSocketMessage {
    private String type; // CHAT_MESSAGE, CHAT_NOTIFICATION, TAB_CHANGE
    private Object data;
    private String userId;
    private String roomId;
    private String timestamp;

    public static ChatWebSocketMessage chatMessage(ChatMessageResponse chatData, String userId, String roomId) {
        return ChatWebSocketMessage.builder()
                .type("CHAT_MESSAGE")
                .data(chatData)
                .userId(userId)
                .roomId(roomId)
                .timestamp(String.valueOf(LocalDateTime.now()))
                .build();
    }

    public static ChatWebSocketMessage chatNotification(String roomId, String lastMessage, String userId) {
        Map<String, Object> notificationData = Map.of(
                "roomId", roomId,
                "lastMessage", lastMessage,
                "hasNewMessage", true
        );
        return ChatWebSocketMessage.builder()
                .type("CHAT_NOTIFICATION")
                .data(notificationData)
                .userId(userId)
                .roomId(roomId)
                .timestamp(String.valueOf(LocalDateTime.now()))
                .build();
    }
}