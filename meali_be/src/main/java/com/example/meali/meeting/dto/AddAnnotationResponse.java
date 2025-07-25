package com.example.meali.meeting.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AddAnnotationResponse {
    private boolean success;
    private String annotationId;
    private String message;
} 