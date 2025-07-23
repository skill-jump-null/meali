package com.example.meali.chat.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class ChatSearchResponse {
    private List<ChatMessageResponse> messages;
    private PaginationInfo pagination;
    private SearchInfo searchInfo;

    public static ChatSearchResponse of(List<ChatMessageResponse> messages,
                                        PaginationInfo pagination,
                                        SearchInfo searchInfo) {
        return ChatSearchResponse.builder()
                .messages(messages)
                .pagination(pagination)
                .searchInfo(searchInfo)
                .build();
    }
}