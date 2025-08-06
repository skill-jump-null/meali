package com.example.meali.common.security;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import javax.crypto.SecretKey;
import java.util.Date;

/**
 * JWT 토큰 생성 및 검증 클래스
 */
@Slf4j
@Component
public class JwtTokenProvider {

    private final SecretKey secretKey;
    private final long accessTokenValidityInMs;
    private final long refreshTokenValidityInMs;

    public JwtTokenProvider(
            @Value("${jwt.secret}") String secret,  // 기본값 제거 - 반드시 설정 필요
            @Value("${jwt.access-token-validity:86400000}") long accessTokenValidityInMs,    // 1일 -> 1시간으로 변경해야 함
            @Value("${jwt.refresh-token-validity:604800000}") long refreshTokenValidityInMs  // 7일
    ) {
        // JWT 시크릿 유효성 검증
        if (!StringUtils.hasText(secret)) {
            throw new IllegalArgumentException("JWT secret cannot be null or empty. Please configure 'jwt.secret' property.");
        }

        // 시크릿 길이 검증 (최소 32자 권장)
        if (secret.length() < 32) {
            log.warn("JWT secret is shorter than recommended 32 characters. Current length: {}", secret.length());
        }

        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes());
        this.accessTokenValidityInMs = accessTokenValidityInMs;
        this.refreshTokenValidityInMs = refreshTokenValidityInMs;

        log.info("JWT Token Provider initialized with access token validity: {}ms, refresh token validity: {}ms",
                accessTokenValidityInMs, refreshTokenValidityInMs);
    }

    /**
     * Access Token 생성
     * @param userId 사용자 ID
     * @param role 사용자 역할 (ADMIN, MENTOR, MENTEE)
     * @return JWT Access Token
     */
    public String generateAccessToken(String userId, String role) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + accessTokenValidityInMs);

        return Jwts.builder()
                .subject(userId)
                .claim("role", role)
                .claim("type", "access")
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(secretKey)
                .compact();
    }

    /**
     * Refresh Token 생성
     * @param userId 사용자 ID
     * @return JWT Refresh Token
     */
    public String generateRefreshToken(String userId) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + refreshTokenValidityInMs);

        return Jwts.builder()
                .subject(userId)
                .claim("type", "refresh")
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(secretKey)
                .compact();
    }

    /**
     * 토큰에서 사용자 ID 추출
     * @param token JWT 토큰
     * @return 사용자 ID
     */
    public String getUserIdFromToken(String token) {
        try {
            Claims claims = parseTokenClaims(token);
            return claims.getSubject();
        } catch (Exception e) {
            log.error("토큰에서 사용자 ID 추출 실패: {}", e.getMessage());
            throw new CustomException(ErrorCode.AUTH_009);
        }
    }

    /**
     * 토큰에서 사용자 역할 추출
     * @param token JWT 토큰
     * @return 사용자 역할
     */
    public String getRoleFromToken(String token) {
        try {
            log.debug("getRoleFromToken 시작 - 토큰 길이: {}", token.length());
            Claims claims = parseTokenClaims(token);
            log.debug("Claims 파싱 성공 - 전체 Claims: {}", claims);

            String role = claims.get("role", String.class);
            log.debug("role claim 추출 결과: '{}'", role);

            // Claims의 모든 키를 확인
            log.debug("Claims에 있는 모든 키: {}", claims.keySet());

            return role;
        } catch (Exception e) {
            log.error("토큰에서 역할 추출 실패: {}", e.getMessage());
            throw new CustomException(ErrorCode.AUTH_009);
        }
    }

    /**
     * 토큰 타입 확인
     * @param token JWT 토큰
     * @return 토큰 타입 (access, refresh)
     */
    public String getTokenType(String token) {
        try {
            Claims claims = parseTokenClaims(token);
            return claims.get("type", String.class);
        } catch (Exception e) {
            log.error("토큰 타입 확인 실패: {}", e.getMessage());
            throw new CustomException(ErrorCode.AUTH_009);
        }
    }

    /**
     * 토큰 유효성 검증
     * @param token JWT 토큰
     * @return 유효하면 true, 아니면 false
     */
    public boolean validateToken(String token) {
        try {
            parseTokenClaims(token);
            return true;
        } catch (ExpiredJwtException e) {
            log.warn("만료된 JWT 토큰: {}", e.getMessage());
            throw new CustomException(ErrorCode.AUTH_010);
        } catch (UnsupportedJwtException e) {
            log.warn("지원하지 않는 JWT 토큰: {}", e.getMessage());
            throw new CustomException(ErrorCode.AUTH_009);
        } catch (MalformedJwtException e) {
            log.warn("잘못된 형식의 JWT 토큰: {}", e.getMessage());
            throw new CustomException(ErrorCode.AUTH_009);
        } catch (SignatureException e) {
            log.warn("JWT 서명 검증 실패: {}", e.getMessage());
            throw new CustomException(ErrorCode.AUTH_009);
        } catch (IllegalArgumentException e) {
            log.warn("빈 JWT 토큰: {}", e.getMessage());
            throw new CustomException(ErrorCode.AUTH_009);
        } catch (Exception e) {
            log.error("JWT 토큰 검증 중 예외 발생: {}", e.getMessage());
            throw new CustomException(ErrorCode.AUTH_009);
        }
    }

    /**
     * Access Token인지 확인
     * @param token JWT 토큰
     * @return Access Token이면 true
     */
    public boolean isAccessToken(String token) {
        return "access".equals(getTokenType(token));
    }

    /**
     * Refresh Token인지 확인
     * @param token JWT 토큰
     * @return Refresh Token이면 true
     */
    public boolean isRefreshToken(String token) {
        return "refresh".equals(getTokenType(token));
    }

    /**
     * 토큰 만료 시간 반환
     * @param token JWT 토큰
     * @return 만료 시간 (Date)
     */
    public Date getExpirationDateFromToken(String token) {
        try {
            Claims claims = parseTokenClaims(token);
            return claims.getExpiration();
        } catch (Exception e) {
            log.error("토큰 만료 시간 추출 실패: {}", e.getMessage());
            throw new CustomException(ErrorCode.AUTH_009);
        }
    }

    /**
     * 토큰 만료까지 남은 시간 (밀리초)
     * @param token JWT 토큰
     * @return 남은 시간 (밀리초)
     */
    public long getTimeToExpirationInMs(String token) {
        Date expirationDate = getExpirationDateFromToken(token);
        return expirationDate.getTime() - System.currentTimeMillis();
    }

    /**
     * 토큰에서 Claims 파싱 (최신 JJWT API 사용)
     * @param token JWT 토큰
     * @return Claims 객체
     */
    private Claims parseTokenClaims(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    /**
     * Access Token 유효성 검증 (타입 확인 포함)
     * @param token JWT 토큰
     * @return 유효한 Access Token이면 true
     */
    public boolean validateAccessToken(String token) {
        return validateToken(token) && isAccessToken(token);
    }

    /**
     * Refresh Token 유효성 검증 (타입 확인 포함)
     * @param token JWT 토큰
     * @return 유효한 Refresh Token이면 true
     */
    public boolean validateRefreshToken(String token) {
        return validateToken(token) && isRefreshToken(token);
    }
}