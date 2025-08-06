package com.example.chatservice.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class AutoSubscriptionService {

    private final RoomSubscriptionService roomSubscriptionService;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${chat.main-server.url:http://localhost:8080}")
    private String mainServerUrl;

    /**
     * 사용자의 모든 방을 자동 구독
     */
    public void subscribeUserRooms(String userId) {
        try {
            // 1. 메인 서버에서 사용자의 방 목록 조회
            Set<String> userRoomIds = fetchUserRooms(userId);

            if (userRoomIds.isEmpty()) {
                log.info("사용자 {} 소속 방이 없어 자동 구독을 건너뜁니다", userId);
                return;
            }

            // 2. 모든 방 일괄 구독
            roomSubscriptionService.subscribeMultipleRooms(userId, userRoomIds);

            log.info("사용자 {} 자동 구독 완료: {}개 방", userId, userRoomIds.size());

        } catch (Exception e) {
            log.error("사용자 {} 자동 구독 실패: {}", userId, e.getMessage());
            // 자동 구독 실패는 전체 연결을 방해하지 않도록 예외를 던지지 않음
        }
    }

    /**
     * 사용자가 새로운 방에 참여했을 때 구독 추가
     */
    public void subscribeNewRoom(String userId, String roomId) {
        try {
            roomSubscriptionService.subscribeRoom(userId, roomId);
            log.info("사용자 {} 새 방 {} 구독 완료", userId, roomId);

        } catch (Exception e) {
            log.error("사용자 {} 새 방 {} 구독 실패: {}", userId, roomId, e.getMessage());
        }
    }

    /**
     * 사용자가 방에서 나갔을 때 구독 해제
     */
    public void unsubscribeLeftRoom(String userId, String roomId) {
        try {
            roomSubscriptionService.unsubscribeRoom(userId, roomId);
            log.info("사용자 {} 방 {} 구독 해제 완료", userId, roomId);

        } catch (Exception e) {
            log.error("사용자 {} 방 {} 구독 해제 실패: {}", userId, roomId, e.getMessage());
        }
    }

    /**
     * 사용자 구독 상태 동기화 (필요시 호출)
     */
    public void syncUserSubscriptions(String userId) {
        try {
            // 1. 기존 구독 해제
            roomSubscriptionService.unsubscribeAllRooms(userId);

            // 2. 최신 방 목록으로 재구독
            subscribeUserRooms(userId);

            log.info("사용자 {} 구독 상태 동기화 완료", userId);

        } catch (Exception e) {
            log.error("사용자 {} 구독 상태 동기화 실패: {}", userId, e.getMessage());
        }
    }
}