package com.example.meali.meeting.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.Builder;

@Getter
@Setter
@Builder
public class AnnotationMessage {
    private String type;
    private String userId;
    private String userName;
    private String annotationId;
    private String annotationType;
    private Object data;
    private Integer screenWidth;
    private Integer screenHeight;
    private String message;
    private String targetUserId; // 음성 제어 대상
    private Boolean audioEnabled; // 음성 on/off
} 