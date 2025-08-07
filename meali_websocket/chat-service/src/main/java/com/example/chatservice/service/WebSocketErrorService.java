package com.example.chatservice.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

import java.io.IOException;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class WebSocketErrorService {

    private final ObjectMapper objectMapper = new ObjectMapper();

    public void sendError(WebSocketSession session, String errorCode, String message) {
        try {
            Map<String, Object> errorResponse = Map.of(
                    "type", "ERROR",
                    "errorCode", errorCode,
                    "message", message,
                    "timestamp", System.currentTimeMillis()
            );

            String errorJson = objectMapper.writeValueAsString(errorResponse);
            session.sendMessage(new TextMessage(errorJson));

            log.warn("에러 메시지 전송: {} - {}", errorCode, message);
        } catch (IOException e) {
            log.error("에러 메시지 전송 실패: {}", e.getMessage());
        }
    }

    public void sendSuccess(WebSocketSession session, String type, Object data) {
        try {
            Map<String, Object> successResponse = Map.of(
                    "type", type,
                    "success", true,
                    "data", data != null ? data : Map.of(),
                    "timestamp", System.currentTimeMillis()
            );

            String successJson = objectMapper.writeValueAsString(successResponse);
            session.sendMessage(new TextMessage(successJson));

        } catch (IOException e) {
            log.error("성공 메시지 전송 실패: {}", e.getMessage());
        }
    }
}