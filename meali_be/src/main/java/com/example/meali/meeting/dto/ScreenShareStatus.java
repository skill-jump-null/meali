package com.example.meali.meeting.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.Builder;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ScreenShareStatus {
    private boolean isActive;
    private String sharerUserId;
    private String sharerUserName;
    private LocalDateTime startedAt;
}