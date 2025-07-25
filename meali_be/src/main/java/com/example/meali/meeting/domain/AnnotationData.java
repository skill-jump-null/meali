package com.example.meali.meeting.domain;

import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;
import com.example.meali.meeting.dto.AnnotationType;

@Getter
@Setter
public class AnnotationData {
    private String annotationId;
    private String userId;
    private String userName;
    private AnnotationType type;
    private Object data;
    private LocalDateTime createdAt;
    private Double screenWidth;
    private Double screenHeight;
} 