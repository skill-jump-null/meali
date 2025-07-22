package com.example.meali.websocket.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ChatMessage {
    private String type; // chat_message, chat_typing, chat_emoji_reaction
    private String userId;
    private String userName;
    private String message;
    private String emojiType;
    private String targetMessageId;
    private Long timestamp;

    public ChatMessage() {
        this.timestamp = System.currentTimeMillis();
    }

    // Getters and Setters
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getEmojiType() { return emojiType; }
    public void setEmojiType(String emojiType) { this.emojiType = emojiType; }

    public String getTargetMessageId() { return targetMessageId; }
    public void setTargetMessageId(String targetMessageId) { this.targetMessageId = targetMessageId; }

    public Long getTimestamp() { return timestamp; }
    public void setTimestamp(Long timestamp) { this.timestamp = timestamp; }
}