package com.example.meali.user.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

/**
 * Redis 기반 토큰 관리 서비스
 * - Refresh Token을 DB 대신 Redis에 저장 (성능 향상)
 * - Access Token 블랙리스트 관리 (즉시 무효화)
 * - TTL(Time To Live)을 활용한 자동 만료 처리
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class RedisTokenService {

    private final StringRedisTemplate stringRedisTemplate;

    @Value("${jwt.redis.refresh-token-prefix:refresh:}")
    private String refreshTokenPrefix;

    @Value("${jwt.redis.access-token-blacklist-prefix:blacklist:}")
    private String blacklistPrefix;

    @Value("${jwt.redis.enabled:true}")
    private boolean redisEnabled;

    // ================================
    // Refresh Token 관리 (DB 대신 Redis 사용)
    // ================================

    /**
     * Refresh Token을 Redis에 저장
     * 기존 DB 방식을 대체하여 성능 향상
     * 
     * @param userId 사용자 ID
     * @param refreshToken Reference Token (랜덤 문자열)
     * @param expiration 만료 시간 (일반적으로 7일)
     */
    public void saveRefreshToken(String userId, String refreshToken, Duration expiration) {
        if (!redisEnabled) {
            log.debug("Redis 비활성화됨 - Refresh Token 저장 스킵: userId={}", userId);
            return;
        }

        // 입력값 검증 (프로젝트 규칙: if문 + CustomException)
        if (userId == null || userId.trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }
        
        if (refreshToken == null || refreshToken.trim().isEmpty()) {
            throw new CustomException(ErrorCode.AUTH_011);
        }

        if (expiration == null || expiration.isNegative()) {
            throw new CustomException(ErrorCode.AUTH_011);
        }

        String redisKey = refreshTokenPrefix + userId;
        
        // Redis에 토큰 저장 (TTL 설정으로 자동 만료)
        stringRedisTemplate.opsForValue().set(redisKey, refreshToken, expiration);
        
        log.info("Refresh Token Redis 저장 성공 - userId: {}, TTL: {}초", userId, expiration.getSeconds());
    }

    /**
     * Refresh Token 검증
     * Redis에서 토큰 일치 여부 확인
     * 
     * @param userId 사용자 ID
     * @param refreshToken 검증할 토큰
     * @return 토큰 유효 여부
     */
    public boolean validateRefreshToken(String userId, String refreshToken) {
        if (!redisEnabled) {
            return false;
        }

        // 입력값 검증
        if (userId == null || userId.trim().isEmpty()) {
            return false;
        }
        
        if (refreshToken == null || refreshToken.trim().isEmpty()) {
            return false;
        }

        String redisKey = refreshTokenPrefix + userId;
        String storedToken = stringRedisTemplate.opsForValue().get(redisKey);
        
        // Redis에 토큰이 없으면 만료/없음
        if (storedToken == null) {
            log.warn("Refresh Token 없음 또는 만료 - userId: {}", userId);
            return false;
        }

        boolean isValid = refreshToken.equals(storedToken);
        
        if (isValid) {
            log.debug("Refresh Token 검증 성공 - userId: {}", userId);
        } else {
            log.warn("Refresh Token 불일치 - userId: {}", userId);
        }
        
        return isValid;
    }

    /**
     * Refresh Token 삭제 (로그아웃시 사용)
     * 
     * @param userId 사용자 ID
     * @return 삭제 성공 여부
     */
    public boolean deleteRefreshToken(String userId) {
        if (!redisEnabled) {
            return false;
        }

        if (userId == null || userId.trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }

        String redisKey = refreshTokenPrefix + userId;
        Boolean deleted = stringRedisTemplate.delete(redisKey);
        
        if (Boolean.TRUE.equals(deleted)) {
            log.info("Refresh Token 삭제 성공 - userId: {}", userId);
            return true;
        } else {
            log.warn("Refresh Token 삭제 실패 (키 없음) - userId: {}", userId);
            return false;
        }
    }

    /**
     * Refresh Token 존재 여부 확인
     * 
     * @param userId 사용자 ID
     * @return 토큰 존재 여부
     */
    public boolean existsRefreshToken(String userId) {
        if (!redisEnabled || userId == null || userId.trim().isEmpty()) {
            return false;
        }

        String redisKey = refreshTokenPrefix + userId;
        return Boolean.TRUE.equals(stringRedisTemplate.hasKey(redisKey));
    }

    // ================================
    // Access Token 블랙리스트 관리
    // ================================

    /**
     * Access Token을 블랙리스트에 추가
     * 로그아웃시 토큰 즉시 무효화를 위해 사용
     * 
     * @param accessToken 블랙리스트할 JWT 토큰
     * @param expiration 토큰의 남은 만료 시간
     */
    public void addToBlacklist(String accessToken, Duration expiration) {
        if (!redisEnabled) {
            log.debug("Redis 비활성화됨 - 블랙리스트 추가 스킵");
            return;
        }

        // 입력값 검증
        if (accessToken == null || accessToken.trim().isEmpty()) {
            throw new CustomException(ErrorCode.AUTH_011);
        }
        
        if (expiration == null || expiration.isNegative()) {
            throw new CustomException(ErrorCode.AUTH_011);
        }

        String redisKey = blacklistPrefix + accessToken;
        
        // 블랙리스트에 추가 (토큰 만료시간까지만 보관)
        stringRedisTemplate.opsForValue().set(redisKey, "blacklisted", expiration);
        
        log.info("Access Token 블랙리스트 추가 - TTL: {}초", expiration.getSeconds());
    }

    /**
     * Access Token 블랙리스트 확인
     * 인증 필터에서 매 요청마다 호출 (성능 중요!)
     * 
     * @param accessToken 확인할 JWT 토큰
     * @return 블랙리스트 여부
     */
    public boolean isBlacklisted(String accessToken) {
        if (!redisEnabled) {
            return false;
        }

        // 입력값 검증 (null 체크만, 예외는 던지지 않음 - 서비스 중단 방지)
        if (accessToken == null || accessToken.trim().isEmpty()) {
            return false;
        }

        String redisKey = blacklistPrefix + accessToken;
        Boolean exists = stringRedisTemplate.hasKey(redisKey);
        
        if (Boolean.TRUE.equals(exists)) {
            log.debug("블랙리스트된 토큰 감지");
            return true;
        }
        
        return false;
    }

    /**
     * 블랙리스트에서 토큰 제거 (관리/테스트 목적)
     * 
     * @param accessToken 제거할 토큰
     * @return 제거 성공 여부
     */
    public boolean removeFromBlacklist(String accessToken) {
        if (!redisEnabled) {
            return false;
        }

        if (accessToken == null || accessToken.trim().isEmpty()) {
            throw new CustomException(ErrorCode.AUTH_011);
        }

        String redisKey = blacklistPrefix + accessToken;
        Boolean deleted = stringRedisTemplate.delete(redisKey);
        
        if (Boolean.TRUE.equals(deleted)) {
            log.info("블랙리스트에서 토큰 제거 성공");
            return true;
        }
        
        return false;
    }

    // ================================
    // 유틸리티 메서드
    // ================================

    /**
     * Redis 연결 상태 확인 (헬스체크용)
     * 
     * @return Redis 연결 가능 여부
     */
    public boolean isRedisAvailable() {
        if (!redisEnabled) {
            return false;
        }

        String pong = stringRedisTemplate.getConnectionFactory()
                .getConnection()
                .ping();
                
        return "PONG".equals(pong);
    }

    /**
     * 토큰 관리 통계 조회 (모니터링/디버깅용)
     * 
     * @param userId 특정 사용자 (null이면 전체 통계)
     * @return 통계 정보
     */
    public String getTokenStats(String userId) {
        if (!redisEnabled) {
            return "Redis 비활성화됨";
        }

        if (userId != null && !userId.trim().isEmpty()) {
            // 특정 사용자의 토큰 정보
            boolean hasRefreshToken = existsRefreshToken(userId);
            return String.format("사용자 %s: Refresh Token 존재=%s", userId, hasRefreshToken);
        } else {
            // 전체 통계 조회
            Long refreshTokenCount = stringRedisTemplate.countExistingKeys(
                stringRedisTemplate.keys(refreshTokenPrefix + "*")
            );
            Long blacklistCount = stringRedisTemplate.countExistingKeys(
                stringRedisTemplate.keys(blacklistPrefix + "*")
            );
            
            return String.format("전체 통계 - Refresh Token: %d개, 블랙리스트: %d개", 
                               refreshTokenCount, blacklistCount);
        }
    }
}