package com.example.meali.meeting.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.Builder;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MeetingSettings {
    private int maxParticipants = 10;
    private boolean allowAnnotations = true;
    private boolean allowScreenShare = true;
    private String meetingType = "STUDY";
}