package com.example.meali.chat.dto.response;

import com.example.meali.chat.entity.ChattingMessage;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ChatMessageResponse {
    private String chatMessageId;
    private String userId;
    private String userName;
    private String profileImage;
    private String content;
    private String createdAt;
    private String originMessageId;
    private String originMessageContent;

    public static ChatMessageResponse from(ChattingMessage message, String userName, String profileImage, String originMessageContent){
        return ChatMessageResponse.builder()
                .chatMessageId(message.getId())
                .userId(message.getUserId())
                .userName(userName)
                .profileImage(profileImage)
                .content(message.getContent())
                .createdAt(String.valueOf(message.getCreatedAt()))
                .originMessageId(message.getChattingId())
                .originMessageContent(originMessageContent)
                .build();
    }
}
