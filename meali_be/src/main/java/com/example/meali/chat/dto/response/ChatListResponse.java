package com.example.meali.chat.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class ChatListResponse {
    private List<ChatMessageResponse> messages;
    private boolean hasMore;
    private String cursor;

    public static ChatListResponse of(List<ChatMessageResponse> messages, boolean hasMore, String cursor) {
        return ChatListResponse.builder()
                .messages(messages)
                .hasMore(hasMore)
                .cursor(cursor)
                .build();
    }
}