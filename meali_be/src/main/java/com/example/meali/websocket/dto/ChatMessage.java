package com.example.meali.websocket.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ChatMessage {
    // Getters and Setters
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

}