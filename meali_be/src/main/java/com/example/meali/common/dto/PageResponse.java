package com.example.meali.common.dto;

import lombok.Builder;
import lombok.Getter;
import org.springframework.data.domain.Page;

import java.util.List;

@Getter
@Builder
public class PageResponse<T> {
    private List<T> content;
    private PaginationInfo pagination;

    public static <T> PageResponse<T> of(List<T> content, PaginationInfo pagination) {
        return PageResponse.<T>builder()
                .content(content)
                .pagination(pagination)
                .build();
    }

    public static <T> PageResponse<T> from(Page<T> page) {
        PaginationInfo pagination = PaginationInfo.of(
                page.getNumber() + 1, // 1-based로 변환
                page.getTotalPages(),
                page.getTotalElements(),
                page.getSize()
        );

        return PageResponse.<T>builder()
                .content(page.getContent())
                .pagination(pagination)
                .build();
    }
}