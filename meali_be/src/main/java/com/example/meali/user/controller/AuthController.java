package com.example.meali.user.controller;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.common.response.ApiResponse;
import com.example.meali.common.security.JwtTokenProvider;
import com.example.meali.user.dto.request.auth.SignInRequest;
import com.example.meali.user.dto.request.auth.TokenRefreshRequest;
import com.example.meali.user.dto.response.auth.AuthResponse;
import com.example.meali.user.dto.response.auth.TokenResponse;
import com.example.meali.user.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 인증 관련 API Controller
 * - 로그인, 회원가입, 토큰 갱신, 로그아웃 처리
 */
@Tag(name = "인증", description = "인증 관련 API")
@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtTokenProvider jwtTokenProvider;

    // 자체 로그인
    @Operation(summary = "로그인", description = "이메일과 비밀번호로 로그인합니다.")
    @PostMapping("/signin")
    public ResponseEntity<ApiResponse<AuthResponse>> signin(
            @Valid @RequestBody SignInRequest request,
            HttpServletResponse httpResponse) {
        log.info("로그인 요청: email={}", request.getEmail());

        AuthResponse response = authService.signIn(request);
        log.info("로그인 성공: userId={}", response.getUser().getUserId());

        // 토큰 쿠키에 담기
        setTokenCookies(httpResponse, response.getAccessToken(), response.getRefreshToken());

        return ResponseEntity.ok(
                ApiResponse.success("로그인에 성공했습니다.", response)
        );
    }


    // 로그아웃
    @Operation(summary = "로그아웃", description = "현재 사용자를 로그아웃합니다.")
    @SecurityRequirement(name = "Bearer Authentication")
    @PostMapping("/signout")
    public ResponseEntity<ApiResponse<Object>> signout(
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

/*      // legacy
        String authHeader = httpRequest.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new CustomException(ErrorCode.AUTH_001);
        }

        String token = authHeader.substring(7);*/

        // 쿠키에서 access 토큰 추출
        String token = extractAccessToken(httpRequest);
        if (token == null) {
            throw new CustomException(ErrorCode.AUTH_001);
        }

        String userId = jwtTokenProvider.getUserIdFromToken(token);
        log.info("로그아웃 요청: userId={}", userId);
        authService.signOut(userId);
        log.info("로그아웃 성공: userId={}", userId);

        // 쿠키 제거
        clearTokenCookies(httpResponse);

        return ResponseEntity.ok(
                ApiResponse.success("로그아웃이 완료되었습니다.", null)
        );
    }

    // 토큰 갱신
    @Operation(summary = "토큰 갱신", description = "리프레시 토큰을 사용하여 액세스 토큰을 갱신합니다.")
    @PostMapping("/refresh-access")
    public ResponseEntity<ApiResponse<TokenResponse>> refreshAccessToken(
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {
        log.info("토큰 갱신 요청");

        // 쿠키에서 refresh 토큰 추출
        String refreshToken = extractRefreshToken(httpRequest);
        if (refreshToken == null) {
            throw new CustomException(ErrorCode.AUTH_010);
        }
        // access + refresh 토큰 재발급
        TokenResponse tokenResponse = authService.refreshAccessToken(
                new TokenRefreshRequest(refreshToken));

        // 새 토큰을 쿠키로 ㄱㄱ
        setTokenCookies(httpResponse, tokenResponse.getAccessToken(), tokenResponse.getRefreshToken());
//        TokenResponse response = authService.refreshAccessToken(httpRequest);
        log.info("토큰 갱신 성공");

        return ResponseEntity.ok(
                ApiResponse.success("토큰이 갱신되었습니다.", tokenResponse)
        );
    }

    // 토큰 -> HttpOnly 쿠키로 설정
    private void setTokenCookies(HttpServletResponse httpResponse, String accessToken, String refreshToken) {
/*      // 원 방식 addCookie : 브라우저가 기본 SameSite=Lax로 처리함 → Cross-origin 요청 시 쿠키 안 붙음
        boolean isSecure = false;  // 개발할 때에는 true로 해야 함
        Cookie accessCookie = new Cookie("accessToken", accessToken);
        accessCookie.setHttpOnly(true);
        accessCookie.setPath("/");
        accessCookie.setMaxAge(60 * 60);  // 1시간 -> 15분으로 변경
        accessCookie.setSecure(isSecure);  // 배포할때에는 ture
//        httpResponse.addCookie(accessCookie);

        Cookie refreshCookie = new Cookie("refreshToken", refreshToken);
        refreshCookie.setHttpOnly(true);
        refreshCookie.setPath("/api/auth");
        refreshCookie.setMaxAge(7 * 24 * 60 * 60);
        refreshCookie.setSecure(isSecure);
//        httpResponse.addCookie(refreshCookie);*/

        // setHeader로 실행
        boolean isSecure = false; // 개발환경

        if (isSecure) {
            // 운영환경 (HTTPS): SameSite=None + Secure 필수
            httpResponse.addHeader("Set-Cookie",
                    String.format("accessToken=%s; Path=/; Max-Age=%d; HttpOnly; SameSite=None; Secure",
                            accessToken, 60 * 60));
            httpResponse.addHeader("Set-Cookie",
                    String.format("refreshToken=%s; Path=/; Max-Age=%d; HttpOnly; SameSite=None; Secure",
                            refreshToken, 7 * 24 * 60 * 60));
        } else {
            // 개발환경 (HTTP): SameSite=Lax 사용 (None은 Secure 없이 사용 불가)
            httpResponse.addHeader("Set-Cookie",
                    String.format("accessToken=%s; Path=/; Max-Age=%d; HttpOnly; SameSite=Lax",
                            accessToken, 60 * 60));
            httpResponse.addHeader("Set-Cookie",
                    String.format("refreshToken=%s; Path=/; Max-Age=%d; HttpOnly; SameSite=Lax",
                            refreshToken, 7 * 24 * 60 * 60));
        }

        log.info("쿠키 설정 완료 - refreshToken:{}, accessToken:{},\n HTTPS: {}, SameSite: {}", refreshToken, accessToken, isSecure, isSecure ? "None" : "Lax");
    }

    // 토큰 쿠키 제거
    private String extractAccessToken(HttpServletRequest httpRequest) {
        Cookie[] cookies = httpRequest.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (cookie.getName().equals("accessToken")) {
                    return cookie.getValue();
                }
            }
        }
        return null;
    }

    private String extractRefreshToken(HttpServletRequest httpRequest) {
        Cookie[] cookies = httpRequest.getCookies();
        if (cookies != null) {
            for (Cookie cookie : cookies) {
                if (cookie.getName().equals("refreshToken")) {
                    return cookie.getValue();
                }
            }
        }
        return null;
    }

    // 토큰 쿠키 제거
    private void clearTokenCookies(HttpServletResponse httpResponse) {
        Cookie clearAccessCookie = new Cookie("accessToken", "");
        clearAccessCookie.setHttpOnly(true);
        clearAccessCookie.setPath("/");
        clearAccessCookie.setMaxAge(0);
        httpResponse.addCookie(clearAccessCookie);

        Cookie clearRefreshTokenCookie = new Cookie("refreshToken", "");
        clearRefreshTokenCookie.setHttpOnly(true);
        clearRefreshTokenCookie.setPath("/api/auth");
        clearRefreshTokenCookie.setMaxAge(0);
        httpResponse.addCookie(clearRefreshTokenCookie);
    }
}
