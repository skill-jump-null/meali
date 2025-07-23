package com.example.meali.websocket.domain;

import com.example.meali.websocket.dto.AnnotationType;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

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
    
    // 상대 좌표로 변환된 데이터 (0.0 ~ 1.0)
    private Object normalizedData;
}