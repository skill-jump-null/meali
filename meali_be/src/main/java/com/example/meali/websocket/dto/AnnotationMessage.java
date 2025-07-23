package com.example.meali.websocket.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@JsonInclude(JsonInclude.Include.NON_NULL)
public class AnnotationMessage {
    private String type; // annotation_add, annotation_delete, annotation_sync, annotation_clear, annotation_error
    private String annotationId;
    private String userId;
    private String userName;
    private AnnotationType annotationType; // DRAW, TEXT, SHAPE, ERASE
    private Object data; // 타입별 실제 데이터
    private Double screenWidth; // 화면 해상도
    private Double screenHeight;
    private Long timestamp;
    private String sessionId; // 세션 식별용
    private String message; // 에러 메시지 등
    
    public AnnotationMessage() {
        this.timestamp = System.currentTimeMillis();
    }
}