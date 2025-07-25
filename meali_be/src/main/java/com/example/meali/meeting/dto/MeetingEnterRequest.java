package com.example.meali.meeting.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MeetingEnterRequest {
    private String userId;
    private String userName;
    private boolean audioEnabled = true;
    private boolean videoEnabled = true;
}