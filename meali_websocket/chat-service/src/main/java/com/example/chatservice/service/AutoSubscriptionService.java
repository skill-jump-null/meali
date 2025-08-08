package com.example.chatservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class AutoSubscriptionService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final RoomSubscriptionService roomSubscriptionService;

    /**
     * 사용자의 모든 방을 자동 구독
     */
    public void subscribeUserRooms(String userId) {
        try {
            // Redis에서 사용자의 방 목록 조회
            String userRoomsKey = "user:" + userId + ":rooms";
            Set<Object> roomObjects = redisTemplate.opsForSet().members(userRoomsKey);

            if (roomObjects == null || roomObjects.isEmpty()) {
                log.info("사용자 {} 자동 구독할 방이 없습니다.", userId);
                return;
            }

            int subscribedCount = 0;
            for (Object roomObj : roomObjects) {
                try {
                    String roomId = roomObj.toString();
                    roomSubscriptionService.subscribeRoom(userId, roomId);
                    subscribedCount++;
                } catch (Exception e) {
                    log.error("방 {} 자동 구독 실패: {}", roomObj, e.getMessage());
                }
            }

            log.info("사용자 {} 자동 구독 완료: {} / {} 개 방", userId, subscribedCount, roomObjects.size());

        } catch (Exception e) {
            log.error("사용자 {} 자동 구독 처리 실패: {}", userId, e.getMessage());
        }
    }

    /**
     * 사용자의 방 목록을 Redis에서 새로고침 후 재구독
     */
    public void refreshAndResubscribe(String userId) {
        try {
            // 기존 구독 모두 해제
            roomSubscriptionService.unsubscribeAllRooms(userId);

            // 새로 자동 구독
            subscribeUserRooms(userId);

            log.info("사용자 {} 방 구독 새로고침 완료", userId);

        } catch (Exception e) {
            log.error("사용자 {} 방 구독 새로고침 실패: {}", userId, e.getMessage());
        }
    }
}