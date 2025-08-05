package com.example.meali.notice.dto.response;

import com.example.meali.common.dto.PaginationInfo;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
@Builder

@JsonInclude(JsonInclude.Include.NON_NULL)
public class NoticeListResponse {
    private List<NoticeInfo> notices;
    private PaginationInfo paginationInfo;
}
