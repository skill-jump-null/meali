package com.example.meali.websocket.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class AddAnnotationResponse {
    private String annotationId;
    private boolean success;
    private String message;
}