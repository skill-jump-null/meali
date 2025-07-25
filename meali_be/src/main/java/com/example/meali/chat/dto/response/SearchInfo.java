package com.example.meali.chat.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SearchInfo {
    private String keyword;
    private long totalMatches;

    public static SearchInfo of(String keyword, long totalMatches) {
        return SearchInfo.builder()
                .keyword(keyword)
                .totalMatches(totalMatches)
                .build();
    }
}
