package com.example.meali.meeting.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;
import java.util.List;

@Getter
@Setter
@Builder
public class AnnotationSyncResponse {
    private List<Object> annotations;
    private String screenShareUserId;
    private String screenShareUserName;
    private boolean screenShareActive;
} 