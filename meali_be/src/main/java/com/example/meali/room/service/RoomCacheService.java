package com.example.meali.room.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RoomCacheService {

    private final RedisTemplate<String, Object> redisTemplate;

    /**
     * 사용자의 방 목록을 Redis에 캐시
     */
    public void cacheUserRooms(String userId, List<String> roomIds) {
        try {
            String key = "user:" + userId + ":rooms";

            // 기존 캐시 삭제
            redisTemplate.delete(key);

            // 새로운 방 목록 저장 (Set으로 저장하여 중복 제거)
            if (!roomIds.isEmpty()) {
                redisTemplate.opsForSet().add(key, roomIds.toArray(new String[0]));
                redisTemplate.expire(key, Duration.ofHours(24)); // 24시간 TTL
            }

            log.debug("사용자 {} 방 목록 캐시 완료: {} 개 방", userId, roomIds.size());

        } catch (Exception e) {
            log.error("사용자 {} 방 목록 캐시 실패: {}", userId, e.getMessage());
        }
    }

    /**
     * 사용자의 캐시된 방 목록 조회
     */
    public Set<String> getUserRoomsFromCache(String userId) {
        try {
            String key = "user:" + userId + ":rooms";
            Set<Object> roomObjects = redisTemplate.opsForSet().members(key);

            if (roomObjects != null) {
                return roomObjects.stream()
                        .map(Object::toString)
                        .collect(Collectors.toSet());
            }

        } catch (Exception e) {
            log.error("사용자 {} 방 목록 캐시 조회 실패: {}", userId, e.getMessage());
        }

        return Set.of();
    }

    /**
     * 사용자의 방 목록 캐시 삭제
     */
    public void clearUserRoomsCache(String userId) {
        try {
            String key = "user:" + userId + ":rooms";
            redisTemplate.delete(key);
            log.debug("사용자 {} 방 목록 캐시 삭제 완료", userId);

        } catch (Exception e) {
            log.error("사용자 {} 방 목록 캐시 삭제 실패: {}", userId, e.getMessage());
        }
    }

    /**
     * 사용자를 특정 방 캐시에 추가
     */
    public void addUserToRoomCache(String userId, String roomId) {
        try {
            String key = "user:" + userId + ":rooms";
            redisTemplate.opsForSet().add(key, roomId);
            redisTemplate.expire(key, Duration.ofHours(24));

        } catch (Exception e) {
            log.error("사용자 {} 방 {} 캐시 추가 실패: {}", userId, roomId, e.getMessage());
        }
    }

    /**
     * 사용자를 특정 방 캐시에서 제거
     */
    public void removeUserFromRoomCache(String userId, String roomId) {
        try {
            String key = "user:" + userId + ":rooms";
            redisTemplate.opsForSet().remove(key, roomId);

        } catch (Exception e) {
            log.error("사용자 {} 방 {} 캐시 제거 실패: {}", userId, roomId, e.getMessage());
        }
    }
}