package com.example.chatservice.service;

import com.example.chatservice.handler.GlobalWebSocketHandler;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class BroadcastConsumerService {

    private final GlobalWebSocketHandler globalWebSocketHandler;
    private final RoomSubscriptionService roomSubscriptionService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @KafkaListener(topics = "chat.broadcast", groupId = "chat-service-group")
    public void handleBroadcastMessage(String message) {
        try {
            Map<String, Object> broadcastData = objectMapper.readValue(message, Map.class);
            String roomId = (String) broadcastData.get("roomId");
            String senderId = (String) broadcastData.get("senderId");

            // 해당 방을 구독한 사용자들 조회
            Set<String> subscribedUsers = roomSubscriptionService.getUsersInRoom(roomId);

            // 채팅 메시지 구성
            Map<String, Object> chatMessage = Map.of(
                    "type", "CHAT_MESSAGE",
                    "data", broadcastData,
                    "timestamp", System.currentTimeMillis()
            );

            // 발신자 제외하고 브로드캐스트
            int sentCount = 0;
            for (String userId : subscribedUsers) {
                if (!userId.equals(senderId)) {
                    if (globalWebSocketHandler.sendMessageToUser(userId, chatMessage)) {
                        sentCount++;
                    }
                }
            }

            log.info("방 {} 브로드캐스트 완료: {} 명에게 전송", roomId, sentCount);

        } catch (Exception e) {
            log.error("브로드캐스트 처리 실패: {}", e.getMessage());
        }
    }
}