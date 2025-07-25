package com.example.meali.user.dto.response.auth;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 토큰 갱신 응답 DTO
 * Refresh Token으로 새로운 Access Token 발급 시 응답
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class TokenResponse {

    // 새로 발급한 access token
    private String accessToken;

    // 새로 발급한 refresh token
    private String refreshToken;

}
