package com.example.meali.test;

import com.example.meali.common.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/test")
public class JwtTestController {

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @GetMapping("/hello")
    public String hello() {
        return "Hello! JWT Test Controller is working!";
    }

    @PostMapping("/token")
    public Map<String, Object> createToken(@RequestBody Map<String, String> req) {
        try {
            String userId = req.get("userId");
            String role = req.get("role");

            // 실제 JwtTokenProvider 메서드 사용
            String accessToken = jwtTokenProvider.generateAccessToken(userId, role);
            String refreshToken = jwtTokenProvider.generateRefreshToken(userId);

            return Map.of(
                    "success", true,
                    "accessToken", accessToken,
                    "refreshToken", refreshToken,
                    "userId", userId,
                    "role", role,
                    "message", "토큰이 생성되었습니다"
            );

        } catch (Exception e) {
            return Map.of(
                    "success", false,
                    "error", e.getMessage()
            );
        }
    }

    @PostMapping("/validate")
    public Map<String, Object> validateToken(@RequestBody Map<String, String> req) {
        try {
            String token = req.get("token");

            // 토큰 유효성 검증
            boolean isValid = jwtTokenProvider.validateToken(token);

            if (isValid) {
                // 토큰에서 정보 추출
                String userId = jwtTokenProvider.getUserIdFromToken(token);
                String role = jwtTokenProvider.getRoleFromToken(token);
                String tokenType = jwtTokenProvider.getTokenType(token);
                Date expiration = jwtTokenProvider.getExpirationDateFromToken(token);
                long timeToExpiration = jwtTokenProvider.getTimeToExpirationInMs(token);

                return Map.of(
                        "valid", true,
                        "userId", userId,
                        "role", role,
                        "tokenType", tokenType,
                        "expiration", expiration.toString(),
                        "timeToExpirationMs", timeToExpiration,
                        "timeToExpirationMin", timeToExpiration / 60000
                );
            } else {
                return Map.of("valid", false);
            }

        } catch (Exception e) {
            return Map.of(
                    "valid", false,
                    "error", e.getMessage()
            );
        }
    }

    @PostMapping("/validate-access")
    public Map<String, Object> validateAccessToken(@RequestBody Map<String, String> req) {
        try {
            String token = req.get("token");

            boolean isValidAccess = jwtTokenProvider.validateAccessToken(token);
            boolean isAccessToken = jwtTokenProvider.isAccessToken(token);

            return Map.of(
                    "isValidAccessToken", isValidAccess,
                    "isAccessTokenType", isAccessToken,
                    "message", isValidAccess ? "유효한 Access Token" : "유효하지 않은 Access Token"
            );

        } catch (Exception e) {
            return Map.of(
                    "isValidAccessToken", false,
                    "error", e.getMessage()
            );
        }
    }

    @PostMapping("/validate-refresh")
    public Map<String, Object> validateRefreshToken(@RequestBody Map<String, String> req) {
        try {
            String token = req.get("token");

            boolean isValidRefresh = jwtTokenProvider.validateRefreshToken(token);
            boolean isRefreshToken = jwtTokenProvider.isRefreshToken(token);

            return Map.of(
                    "isValidRefreshToken", isValidRefresh,
                    "isRefreshTokenType", isRefreshToken,
                    "message", isValidRefresh ? "유효한 Refresh Token" : "유효하지 않은 Refresh Token"
            );

        } catch (Exception e) {
            return Map.of(
                    "isValidRefreshToken", false,
                    "error", e.getMessage()
            );
        }
    }

    @GetMapping("/check")
    public String checkAuth() {
        return "인증 성공!";
    }

    @GetMapping("/admin")
    public String adminOnly() {
        return "관리자 전용!";
    }

    @GetMapping("/auth-test")
    public Map<String, Object> authTest() {
        // 현재 인증 정보 확인
        var auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();

        if (auth != null && auth.isAuthenticated()) {
            return Map.of(
                    "authenticated", true,
                    "principal", auth.getName(),
                    "authorities", auth.getAuthorities().toString(),
                    "message", "인증 성공!"
            );
        } else {
            return Map.of(
                    "authenticated", false,
                    "message", "인증 실패"
            );
        }
    }

}