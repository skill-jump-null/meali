package com.example.meali.notice.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class NoticeRequestDto {
    private String title;
    private String content;
    private String startDate; // yyyy-MM-dd
    private String endDate;
    private String file;
}