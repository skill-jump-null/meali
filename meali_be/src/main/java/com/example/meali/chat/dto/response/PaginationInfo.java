package com.example.meali.chat.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PaginationInfo {
    private int currentPage;
    private int totalPages;
    private long totalElements;
    private int size;
    private boolean hasNext;
    private boolean hasPrevious;

    public static PaginationInfo of(int currentPage, int totalPages, long totalElements, int size) {
        return PaginationInfo.builder()
                .currentPage(currentPage)
                .totalPages(totalPages)
                .totalElements(totalElements)
                .size(size)
                .hasNext(currentPage < totalPages)
                .hasPrevious(currentPage > 1)
                .build();
    }
}