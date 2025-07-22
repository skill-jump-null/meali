package com.example.meali.websocket.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class CanvasMessage {
    private String type; // canvas_draw, canvas_clear, canvas_undo, canvas_tool_change
    private String userId;
    private Double fromX;
    private Double fromY;
    private Double toX;
    private Double toY;
    private String color;
    private Integer size;
    private String tool; // pen, eraser, highlighter
    private Long timestamp;

    public CanvasMessage() {
        this.timestamp = System.currentTimeMillis();
    }

    // Getters and Setters
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public Double getFromX() { return fromX; }
    public void setFromX(Double fromX) { this.fromX = fromX; }

    public Double getFromY() { return fromY; }
    public void setFromY(Double fromY) { this.fromY = fromY; }

    public Double getToX() { return toX; }
    public void setToX(Double toX) { this.toX = toX; }

    public Double getToY() { return toY; }
    public void setToY(Double toY) { this.toY = toY; }

    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }

    public Integer getSize() { return size; }
    public void setSize(Integer size) { this.size = size; }

    public String getTool() { return tool; }
    public void setTool(String tool) { this.tool = tool; }

    public Long getTimestamp() { return timestamp; }
    public void setTimestamp(Long timestamp) { this.timestamp = timestamp; }
}