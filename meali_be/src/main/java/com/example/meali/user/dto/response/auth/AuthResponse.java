package com.example.meali.user.dto.response.auth;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 로그인 응답 DTO
 * 로그인 성공 시 JWT 토큰과 기본 사용자 정보를 포함
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    // JWT access token (1시간 유효)
    private String accessToken;

    // JWT refresh token (7일 유효)
    private String refreshToken;

    // 로그인한 사용자의 기본 정보
    private UserBasicInfo user;

    /**
     * 사용자 기본 정보 내부 클래스
     */
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserBasicInfo {
        private String userId;
        private String name;
        private String profileImage;
        private String school;
        private String grade;
        private String role;

    }


}
