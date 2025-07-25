package com.example.meali.meeting.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AddAnnotationRequest {
    private String userId;
    private String userName;
    private String type;
    private Object data;
    private Integer screenWidth;
    private Integer screenHeight;
} 