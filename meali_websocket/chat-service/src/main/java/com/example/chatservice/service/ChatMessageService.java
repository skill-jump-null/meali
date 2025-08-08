package com.example.chatservice.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class ChatMessageService {

    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final String CHAT_MESSAGE_TOPIC = "chat.message";
    private final ObjectMapper objectMapper = new ObjectMapper();

    public void handleSendMessage(String userId, Map<String, Object> payload) {
        try {
            String roomId = (String) payload.get("roomId");
            Map<String, Object> messageData = (Map<String, Object>) payload.get("data");

            // 메인 서버로 전송할 메시지 구성
            Map<String, Object> kafkaMessage = Map.of(
                    "userId", userId,
                    "roomId", roomId,
                    "content", messageData.get("content"),
                    "originMessageId", messageData.get("originMessageId") !=null ? messageData.get("originMessageId") : ""
            );

            // 카프카로 메인 서버에 메시지 저장 요청
            kafkaTemplate.send(CHAT_MESSAGE_TOPIC, roomId, objectMapper.writeValueAsString(kafkaMessage));
            log.info("채팅 메시지 카프카 전송 완료 - 사용자: {}, 방: {}", userId, roomId);

        } catch (Exception e) {
            log.error("채팅 메시지 처리 실패: {}", e.getMessage());
        }
    }
}