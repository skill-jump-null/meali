package com.example.meali.chat.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@Builder
public class DateInfo {
    private String requestedDate;
    private int messageCount;
    private boolean isToday;

    public static DateInfo of(LocalDate requestedDate, int messageCount) {
        return DateInfo.builder()
                .requestedDate(requestedDate.toString())
                .messageCount(messageCount)
                .isToday(requestedDate.equals(LocalDate.now()))
                .build();
    }
}