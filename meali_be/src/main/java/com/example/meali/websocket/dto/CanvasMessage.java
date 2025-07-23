package com.example.meali.websocket.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CanvasMessage {
    // Getters and Setters (기존 + 추가)
    private String type; // canvas_draw, canvas_clear, canvas_undo, canvas_tool_change, canvas_ping, canvas_pong, canvas_welcome, canvas_error, canvas_user_left
    private String userId;
    private Double fromX;
    private Double fromY;
    private Double toX;
    private Double toY;
    private String color;
    private Integer size;
    private String tool; // pen, eraser, highlighter, marker
    private Long timestamp;
    private String sessionId; // 세션 식별용
    private String message; // 에러 메시지 등에 사용

    public CanvasMessage() {
        this.timestamp = System.currentTimeMillis();
    }

}