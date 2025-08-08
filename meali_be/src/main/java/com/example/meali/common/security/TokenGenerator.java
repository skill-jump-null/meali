package com.example.meali.common.security;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.util.Base64;

/**
 * 보안 토큰 생성 유틸리티
 * - Refresh Token용 암호학적으로 안전한 랜덤 문자열 생성
 * - JWT가 아닌 Reference Token 방식으로 사용
 * - Redis에 저장되는 Refresh Token 생성 전용
 */
@Slf4j
@Component
public class TokenGenerator {

    /**
     * 암호학적으로 안전한 난수 생성기
     * SecureRandom은 예측 불가능한 랜덤 바이트를 생성
     */
    private final SecureRandom secureRandom = new SecureRandom();

    /**
     * Refresh Token의 바이트 길이
     * 32바이트 = 256비트 = 충분한 보안 강도
     * Base64로 인코딩하면 약 43-44자 문자열이 됨
     */
    private static final int REFRESH_TOKEN_BYTE_LENGTH = 32;

    /**
     * 보안 Refresh Token 생성
     * Reference Token 방식: 토큰 자체에는 정보가 없고, Redis에서 검증
     * 
     * 생성 과정:
     * 1. SecureRandom으로 32바이트 랜덤 데이터 생성
     * 2. Base64 URL-Safe 인코딩 (URL에서 안전한 문자만 사용)
     * 3. Padding 제거로 깔끔한 문자열 생성
     * 
     * 예시 결과: "k7jK9mN3pQ8rT6vS1xC4uY2zD5fH8iL0w"
     * 
     * @return 생성된 Refresh Token (43-44자 길이)
     * @throws CustomException 토큰 생성 실패시
     */
    public String generateRefreshToken() {
        if (secureRandom == null) {
            log.error("SecureRandom 인스턴스가 null입니다");
            throw new CustomException(ErrorCode.SERVER_001);
        }

        // 32바이트 랜덤 데이터 생성
        byte[] randomBytes = new byte[REFRESH_TOKEN_BYTE_LENGTH];
        secureRandom.nextBytes(randomBytes);
        
        // 생성된 바이트 배열 검증
        if (randomBytes.length != REFRESH_TOKEN_BYTE_LENGTH) {
            log.error("토큰 바이트 배열 길이 오류: expected={}, actual={}", 
                     REFRESH_TOKEN_BYTE_LENGTH, randomBytes.length);
            throw new CustomException(ErrorCode.SERVER_001);
        }

        // Base64 URL-Safe 인코딩 (패딩 제거)
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
        
        // 생성된 토큰 검증
        if (token == null || token.trim().isEmpty()) {
            log.error("토큰 인코딩 결과가 null 또는 빈 문자열입니다");
            throw new CustomException(ErrorCode.SERVER_001);
        }
        
        // 예상 길이 검증 (43-44자 사이여야 함)
        if (token.length() < 40 || token.length() > 50) {
            log.error("토큰 길이 비정상: expected=43-44, actual={}", token.length());
            throw new CustomException(ErrorCode.SERVER_001);
        }

        log.debug("Refresh Token 생성 성공: length={}", token.length());
        return token;
    }

    /**
     * 세션 ID나 임시 토큰용 짧은 랜덤 문자열 생성
     * Refresh Token보다 짧지만 여전히 보안적으로 안전
     * 
     * @param byteLength 생성할 바이트 길이 (기본: 16바이트)
     * @return Base64 인코딩된 랜덤 문자열
     * @throws CustomException 잘못된 길이이거나 생성 실패시
     */
    public String generateRandomToken(int byteLength) {
        // 바이트 길이 검증
        if (byteLength <= 0 || byteLength > 128) {
            log.error("잘못된 바이트 길이: {}, 허용 범위: 1-128", byteLength);
            throw new CustomException(ErrorCode.USER_002);
        }

        byte[] randomBytes = new byte[byteLength];
        secureRandom.nextBytes(randomBytes);
        
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
        
        if (token == null || token.trim().isEmpty()) {
            log.error("랜덤 토큰 생성 실패");
            throw new CustomException(ErrorCode.SERVER_001);
        }
        
        log.debug("랜덤 토큰 생성 성공: byteLength={}, tokenLength={}", byteLength, token.length());
        return token;
    }

    /**
     * 기본 길이 랜덤 토큰 생성 (16바이트)
     * 세션 ID, 임시 코드 등에 사용 가능
     * 
     * @return 16바이트 기반 랜덤 토큰
     */
    public String generateRandomToken() {
        return generateRandomToken(16);
    }

    /**
     * 토큰의 엔트로피(무작위성) 검증
     * 생성된 토큰이 충분히 랜덤한지 간단히 체크
     * 
     * @param token 검증할 토큰
     * @return 토큰의 품질 점수 (0-100, 높을수록 좋음)
     *//*
    public int validateTokenEntropy(String token) {
        if (token == null || token.length() < 10) {
            return 0;
        }

        // 문자 다양성 검사
        long uniqueChars = token.chars().distinct().count();
        int diversityScore = (int) ((uniqueChars * 100) / token.length());
        
        // 길이 점수 (긴 토큰일수록 안전)
        int lengthScore = Math.min(100, token.length() * 2);
        
        // 종합 점수 (다양성 70% + 길이 30%)
        int totalScore = (diversityScore * 7 + lengthScore * 3) / 10;
        
        log.debug("토큰 엔트로피 검증: length={}, uniqueChars={}, score={}", 
                 token.length(), uniqueChars, totalScore);
        
        return Math.min(100, totalScore);
    }

    *//**
     * 토큰 생성 통계 조회 (모니터링용)
     * SecureRandom의 알고리즘 정보 등을 반환
     * 
     * @return 통계 정보 문자열
     *//*
    public String getGeneratorStats() {
        return String.format("TokenGenerator 통계 - Algorithm: %s, ByteLength: %d", 
                           secureRandom.getAlgorithm(), 
                           REFRESH_TOKEN_BYTE_LENGTH);
    }*/
}