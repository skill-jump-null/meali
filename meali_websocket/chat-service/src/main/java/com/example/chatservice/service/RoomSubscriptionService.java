package com.example.chatservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class RoomSubscriptionService {

    private final StringRedisTemplate redisTemplate;

    private static final String USER_SUBSCRIPTIONS_KEY = "user:%s:subscriptions";
    private static final String ROOM_SUBSCRIBERS_KEY = "room:%s:subscribers";
    private static final long SUBSCRIPTION_TTL_HOURS = 48; // 48시간 TTL

    /**
     * 방 구독
     */
    public void subscribeRoom(String userId, String roomId) {
        try {
            String userKey = String.format(USER_SUBSCRIPTIONS_KEY, userId);
            String roomKey = String.format(ROOM_SUBSCRIBERS_KEY, roomId);

            // 1. 사용자의 구독 방 목록에 추가
            redisTemplate.opsForSet().add(userKey, roomId);
            redisTemplate.expire(userKey, SUBSCRIPTION_TTL_HOURS, TimeUnit.HOURS);

            // 2. 방의 구독자 목록에 추가
            redisTemplate.opsForSet().add(roomKey, userId);
            redisTemplate.expire(roomKey, SUBSCRIPTION_TTL_HOURS, TimeUnit.HOURS);

            log.info("사용자 {} 방 {} 구독 완료", userId, roomId);

        } catch (Exception e) {
            log.error("방 구독 실패 - 사용자: {}, 방: {}, 오류: {}", userId, roomId, e.getMessage());
        }
    }

    /**
     * 방 구독 해제
     */
    public void unsubscribeRoom(String userId, String roomId) {
        try {
            String userKey = String.format(USER_SUBSCRIPTIONS_KEY, userId);
            String roomKey = String.format(ROOM_SUBSCRIBERS_KEY, roomId);

            // 1. 사용자의 구독 방 목록에서 제거
            redisTemplate.opsForSet().remove(userKey, roomId);

            // 2. 방의 구독자 목록에서 제거
            redisTemplate.opsForSet().remove(roomKey, userId);

            log.info("사용자 {} 방 {} 구독 해제", userId, roomId);

        } catch (Exception e) {
            log.error("방 구독 해제 실패 - 사용자: {}, 방: {}, 오류: {}", userId, roomId, e.getMessage());
        }
    }

    /**
     * 사용자의 모든 방 구독 해제
     */
    public void unsubscribeAllRooms(String userId) {
        try {
            String userKey = String.format(USER_SUBSCRIPTIONS_KEY, userId);

            // 1. 사용자가 구독한 모든 방 조회
            Set<String> subscribedRooms = redisTemplate.opsForSet().members(userKey);
            if (subscribedRooms == null || subscribedRooms.isEmpty()) {
                return;
            }

            // 2. 각 방의 구독자 목록에서 사용자 제거
            for (String roomId : subscribedRooms) {
                String roomKey = String.format(ROOM_SUBSCRIBERS_KEY, roomId);
                redisTemplate.opsForSet().remove(roomKey, userId);
            }

            // 3. 사용자의 구독 방 목록 전체 삭제
            redisTemplate.delete(userKey);

            log.info("사용자 {} 모든 방 구독 해제 완료 ({}개 방)", userId, subscribedRooms.size());

        } catch (Exception e) {
            log.error("사용자 {} 전체 구독 해제 실패: {}", userId, e.getMessage());
        }
    }

    /**
     * 특정 방의 구독자 목록 조회
     */
    public Set<String> getUsersInRoom(String roomId) {
        try {
            String roomKey = String.format(ROOM_SUBSCRIBERS_KEY, roomId);
            Set<String> subscribers = redisTemplate.opsForSet().members(roomKey);
            return subscribers != null ? subscribers : Set.of();

        } catch (Exception e) {
            log.error("방 {} 구독자 조회 실패: {}", roomId, e.getMessage());
            return Set.of();
        }
    }

    /**
     * 사용자가 구독한 방 목록 조회
     */
    public Set<String> getUserSubscribedRooms(String userId) {
        try {
            String userKey = String.format(USER_SUBSCRIPTIONS_KEY, userId);
            Set<String> rooms = redisTemplate.opsForSet().members(userKey);
            return rooms != null ? rooms : Set.of();

        } catch (Exception e) {
            log.error("사용자 {} 구독 방 조회 실패: {}", userId, e.getMessage());
            return Set.of();
        }
    }

    /**
     * 사용자가 특정 방을 구독 중인지 확인
     */
    public boolean isUserSubscribedToRoom(String userId, String roomId) {
        try {
            String userKey = String.format(USER_SUBSCRIPTIONS_KEY, userId);
            return redisTemplate.opsForSet().isMember(userKey, roomId);

        } catch (Exception e) {
            log.error("구독 상태 확인 실패 - 사용자: {}, 방: {}, 오류: {}", userId, roomId, e.getMessage());
            return false;
        }
    }

    /**
     * 방에 구독자가 있는지 확인
     */
    public boolean hasSubscribers(String roomId) {
        try {
            String roomKey = String.format(ROOM_SUBSCRIBERS_KEY, roomId);
            Long size = redisTemplate.opsForSet().size(roomKey);
            return size != null && size > 0;

        } catch (Exception e) {
            log.error("방 {} 구독자 존재 확인 실패: {}", roomId, e.getMessage());
            return false;
        }
    }

    /**
     * 특정 방의 구독자 수 조회
     */
    public long getSubscriberCount(String roomId) {
        try {
            String roomKey = String.format(ROOM_SUBSCRIBERS_KEY, roomId);
            Long size = redisTemplate.opsForSet().size(roomKey);
            return size != null ? size : 0;

        } catch (Exception e) {
            log.error("방 {} 구독자 수 조회 실패: {}", roomId, e.getMessage());
            return 0;
        }
    }

    /**
     * 사용자별 여러 방 일괄 구독
     */
    public void subscribeMultipleRooms(String userId, Set<String> roomIds) {
        try {
            for (String roomId : roomIds) {
                subscribeRoom(userId, roomId);
            }
            log.info("사용자 {} 다중 방 구독 완료: {}개 방", userId, roomIds.size());

        } catch (Exception e) {
            log.error("사용자 {} 다중 방 구독 실패: {}", userId, e.getMessage());
        }
    }

    /**
     * 구독 통계 정보
     */
    public String getSubscriptionStats() {
        try {
            // 활성 구독자가 있는 방의 수를 대략적으로 계산
            Set<String> allKeys = redisTemplate.keys("room:*:subscribers");
            int activeRooms = allKeys != null ? allKeys.size() : 0;

            return String.format("활성 방: %d개", activeRooms);

        } catch (Exception e) {
            log.error("구독 통계 조회 실패: {}", e.getMessage());
            return "통계 조회 실패";
        }
    }
}