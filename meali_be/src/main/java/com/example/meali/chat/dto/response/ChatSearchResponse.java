package com.example.meali.chat.dto.response;

import com.example.meali.common.dto.PaginationInfo;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class ChatSearchResponse {
    private List<ChatMessageResponse> content;
    private PaginationInfo pagination;
    private SearchInfo searchInfo;

    public static ChatSearchResponse of(List<ChatMessageResponse> content,
                                        PaginationInfo pagination,
                                        SearchInfo searchInfo) {
        return ChatSearchResponse.builder()
                .content(content)
                .pagination(pagination)
                .searchInfo(searchInfo)
                .build();
    }
}