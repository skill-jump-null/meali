package com.example.meali.chat.dto.response;

import com.example.meali.chat.entity.ChatReadStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ChatReadUpdateResponse {
    private LocalDateTime lastReadTime;

    public static ChatReadUpdateResponse from(ChatReadStatus chatReadStatus){
        return ChatReadUpdateResponse.builder()
                .lastReadTime(chatReadStatus.getLastReadTime())
                .build();
    }
}
