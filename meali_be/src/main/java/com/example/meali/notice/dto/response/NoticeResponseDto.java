package com.example.meali.notice.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Builder

@JsonInclude(JsonInclude.Include.NON_NULL)
public class NoticeResponseDto {
    private String noticeId;
    private String roomId;
    private String title;
    private String content;
    private String startDate;
    private String endDate;
    private String file;
    private String createdAt;
    private String updatedAt;
    private String userId;
}
