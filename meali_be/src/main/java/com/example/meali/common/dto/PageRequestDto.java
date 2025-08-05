package com.example.meali.common.dto;

import lombok.Builder;
import lombok.Getter;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@Getter
@Builder
public class PageRequestDto {
    private static final int DEFAULT_PAGE = 1;
    private static final int DEFAULT_SIZE = 20;
    private static final int MAX_SIZE = 100;

    @Builder.Default
    private int page = DEFAULT_PAGE;

    @Builder.Default
    private int size = DEFAULT_SIZE;

    public static PageRequestDto of(Integer page, Integer size) {
        return PageRequestDto.builder()
                .page(page != null && page > 0 ? page - 1 : 0) // 0-based로 변환
                .size(size != null && size > 0 && size <= MAX_SIZE ? size : DEFAULT_SIZE)
                .build();
    }

    public Pageable toPageable() {
        return PageRequest.of(this.page, this.size);
    }

    public Pageable toPageable(Sort sort) {
        return PageRequest.of(this.page, this.size, sort);
    }
}