package com.example.meali.chat.service;

import com.example.meali.chat.dto.request.SendChatMessageRequest;
import com.example.meali.chat.dto.response.ChatMessageResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class ChatKafkaConsumerService {

    private final ChatService chatService;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @KafkaListener(topics = "chat.message", groupId = "meali-web-group")
    public void handleChatMessage(String message) {
        try {
            Map<String, Object> messageData = objectMapper.readValue(message, Map.class);

            String userId = (String) messageData.get("userId");
            String roomId = (String) messageData.get("roomId");
            String content = (String) messageData.get("content");
            String originMessageId = (String) messageData.get("originMessageId");

            // 채팅 메시지 저장
            SendChatMessageRequest request = new SendChatMessageRequest(content, originMessageId);
            ChatMessageResponse savedMessage = chatService.sendMessage(roomId, userId, request);

            // 웹소켓 서버로 브로드캐스트 요청
            Map<String, Object> broadcastData = Map.of(
                    "roomId", roomId,
                    "senderId", userId,
                    "chatMessageId", StringUtils.hasText(savedMessage.getChatMessageId()) ? savedMessage.getChatMessageId() : "",
                    "originMessageId", StringUtils.hasText(savedMessage.getOriginMessageId()) ? savedMessage.getOriginMessageId() : "",
                    "originMessageContent", StringUtils.hasText(savedMessage.getOriginMessageContent()) ? savedMessage.getOriginMessageContent() : "",
                    "userName", savedMessage.getUserName(),
                    "content", savedMessage.getContent(),
                    "createdAt", savedMessage.getCreatedAt(),
                    "profileImage", StringUtils.hasText(savedMessage.getProfileImage()) ? savedMessage.getProfileImage() : ""
            );

            kafkaTemplate.send("chat.broadcast", roomId, objectMapper.writeValueAsString(broadcastData));
            log.info("채팅 저장 및 브로드캐스트 요청 완료 - 방: {}, 사용자: {}", roomId, userId);

        } catch (Exception e) {
            log.error("채팅 메시지 처리 실패: {}", e.getMessage());
            e.printStackTrace();
        }
    }
}