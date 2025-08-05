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
import jakarta.servlet.http.HttpServletRequest;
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
    // ** -> 두 번 시도하면 500 에러생김
    @Operation(summary = "로그인", description = "이메일과 비밀번호로 로그인합니다.")
    @PostMapping("/signin")
    public ResponseEntity<ApiResponse<AuthResponse>> signin(@Valid @RequestBody SignInRequest request) {
        log.info("로그인 요청: email={}", request.getEmail());

        AuthResponse response = authService.signIn(request);
        log.info("로그인 성공: userId={}",response.getUser().getUserId());

        return ResponseEntity.ok(
                ApiResponse.success("로그인에 성공했습니다.",response)
        );
    }

    // 로그아웃
    @Operation(summary = "로그아웃", description = "현재 사용자를 로그아웃합니다.")
    @SecurityRequirement(name = "Bearer Authentication")
    @PostMapping("/signout")
    public ResponseEntity<ApiResponse<Object>> signout(HttpServletRequest request) {

        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new CustomException(ErrorCode.AUTH_001);
        }

        String token = authHeader.substring(7);
        String userId = jwtTokenProvider.getUserIdFromToken(token);
        log.info("로그아웃 요청: userId={}", userId);

        authService.signOut(userId);
        log.info("로그아웃 성공: userId={}", userId);

        return ResponseEntity.ok(
                ApiResponse.success("로그아웃이 완료되었습니다.", null)
        );
    }

    // 토큰 갱신
    @Operation(summary = "토큰 갱신", description = "리프레시 토큰을 사용하여 액세스 토큰을 갱신합니다.")
    @PostMapping("/refresh-access")
    public ResponseEntity<ApiResponse<TokenResponse>> refreshAccessToken(@Valid @RequestBody TokenRefreshRequest request) {
        log.info("토큰 갱신 요청");

        TokenResponse response = authService.refreshAccessToken(request);
        log.info("토큰 갱신 성공");

        return ResponseEntity.ok(
                ApiResponse.success("토큰이 갱신되었습니다.", response)
        );
    }

}
