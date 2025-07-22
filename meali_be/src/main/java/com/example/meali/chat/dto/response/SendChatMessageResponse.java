package com.example.meali.chat.dto.response;

import com.example.meali.chat.dto.request.SendChatMessageRequest;
import com.example.meali.chat.entity.ChattingMessage;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class SendChatMessageResponse {
    private String chatMessageId;
    private String userId;
    private String userName;
    private String profileImage;
    private String content;
    private LocalDateTime createdAt;
    private String originMessageId;

    public static SendChatMessageResponse from(ChattingMessage message, String userName, String profileImage){
        return SendChatMessageResponse.builder()
                .chatMessageId(message.getId())
                .userId(message.getUserId())
                .userName(userName)
                .profileImage(profileImage)
                .content(message.getContent())
                .createdAt(message.getCreatedAt())
                .originMessageId(message.getChattingId())
                .build();
    }
}
