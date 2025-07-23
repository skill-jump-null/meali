package com.example.meali.meeting.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.Builder;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MeetingEnterResponse {
    private String meetingId;
    private String sessionId;
    private List<MeetingMember> currentMembers;
    private ScreenShareStatus screenShareStatus;
    private MeetingSettings meetingSettings;
}