package com.example.chatservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.socket.WebSocketSession;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserSessionManager {

    private final StringRedisTemplate redisTemplate;

    // WebSocket 세션은 메모리에서 관리 (직렬화 불가)
    private final Map<String, WebSocketSession> activeSessions = new ConcurrentHashMap<>();

    private static final String USER_SESSION_KEY = "user:session:";
    private static final String ACTIVE_USERS_KEY = "users:active";
    private static final long SESSION_TTL_HOURS = 24; // 24시간 TTL

    public void registerSession(String userId, WebSocketSession session) {
        try {
            // 1. WebSocket 세션을 메모리에 저장
            activeSessions.put(userId, session);

            // 2. Redis에 세션 정보 저장
            String sessionKey = USER_SESSION_KEY + userId;
            String sessionInfo = createSessionInfo(session);

            redisTemplate.opsForValue().set(sessionKey, sessionInfo, SESSION_TTL_HOURS, TimeUnit.HOURS);

            // 3. 활성 사용자 목록에 추가
            redisTemplate.opsForSet().add(ACTIVE_USERS_KEY, userId);

            log.info("사용자 {} 세션 등록 완료", userId);

        } catch (Exception e) {
            log.error("사용자 {} 세션 등록 실패: {}", userId, e.getMessage());
        }
    }

    public void removeSession(String userId) {
        try {
            // 1. 메모리에서 세션 제거
            WebSocketSession removedSession = activeSessions.remove(userId);

            // 2. Redis에서 세션 정보 제거
            String sessionKey = USER_SESSION_KEY + userId;
            redisTemplate.delete(sessionKey);

            // 3. 활성 사용자 목록에서 제거
            redisTemplate.opsForSet().remove(ACTIVE_USERS_KEY, userId);

            log.info("사용자 {} 세션 제거 완료", userId);

        } catch (Exception e) {
            log.error("사용자 {} 세션 제거 실패: {}", userId, e.getMessage());
        }
    }

    public WebSocketSession getSession(String userId) {
        return activeSessions.get(userId);
    }

    public boolean isUserOnline(String userId) {
        return activeSessions.containsKey(userId) &&
                redisTemplate.opsForSet().isMember(ACTIVE_USERS_KEY, userId);
    }

    public Set<String> getActiveUsers() {
        return redisTemplate.opsForSet().members(ACTIVE_USERS_KEY);
    }

    public void updateLastActivity(String userId) {
        try {
            WebSocketSession session = activeSessions.get(userId);
            if (session != null) {
                String sessionKey = USER_SESSION_KEY + userId;
                String sessionInfo = createSessionInfo(session);

                redisTemplate.opsForValue().set(sessionKey, sessionInfo, SESSION_TTL_HOURS, TimeUnit.HOURS);
            }
        } catch (Exception e) {
            log.error("사용자 {} 활동 시간 업데이트 실패: {}", userId, e.getMessage());
        }
    }

    public void cleanupInactiveSessions() {
        try {
            Set<String> activeUsersInRedis = redisTemplate.opsForSet().members(ACTIVE_USERS_KEY);
            if (activeUsersInRedis == null) return;

            for (String userId : activeUsersInRedis) {
                // 메모리에는 없지만 Redis에는 있는 경우 (비정상 종료)
                if (!activeSessions.containsKey(userId)) {
                    removeSession(userId);
                }
            }

            log.debug("비활성 세션 정리 완료");

        } catch (Exception e) {
            log.error("비활성 세션 정리 실패: {}", e.getMessage());
        }
    }

    public Map<String, Object> getSessionStats() {
        return Map.of(
                "memorySessionCount", activeSessions.size(),
                "redisActiveUserCount", redisTemplate.opsForSet().size(ACTIVE_USERS_KEY),
                "timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)
        );
    }

    private String createSessionInfo(WebSocketSession session) {
        return String.format("{\"sessionId\":\"%s\",\"remoteAddress\":\"%s\",\"lastActivity\":\"%s\"}",
                session.getId(),
                session.getRemoteAddress(),
                LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)
        );
    }
}