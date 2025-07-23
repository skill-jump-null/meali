package com.example.meali.meeting.dto;

import com.example.meali.meeting.domain.MeetingStatus;
import lombok.Getter;
import lombok.Setter;
import lombok.Builder;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MeetingStatusResponse {
    private String meetingId;
    private MeetingStatus status;
    private int memberCount;
    private List<MeetingMember> members;
    private ScreenShareStatus screenShareStatus;
    private LocalDateTime createdAt;
    private LocalDateTime lastActiveAt;
}