package com.example.meali.chat.dto.request;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class SendChatMessageRequest {
    private String content;
    private String originMessageId;
}
