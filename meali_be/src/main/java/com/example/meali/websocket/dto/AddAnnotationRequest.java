package com.example.meali.websocket.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddAnnotationRequest {
    private String userId;
    private String userName;
    private AnnotationType type;
    private Object data;
    private Double screenWidth;
    private Double screenHeight;
}