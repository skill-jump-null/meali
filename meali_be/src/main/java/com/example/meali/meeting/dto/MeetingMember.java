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
public class MeetingMember {
    private String userId;
    private String userName;
    private boolean audioEnabled;
    private boolean videoEnabled;
    private LocalDateTime joinedAt;
}