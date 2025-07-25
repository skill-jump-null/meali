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
import jakarta.annotation.Resource;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.coyote.Response;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 인증 관련 API Controller
 * - 로그인, 회원가입, 토큰 갱신, 로그아웃 처리
 */
@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final JwtTokenProvider jwtTokenProvider;

    // 자체 로그인
    @PostMapping("/signin")
    public ResponseEntity<ApiResponse<AuthResponse>> signin(@Valid @RequestBody SignInRequest request) {
        log.info("로그인 요청: email={}", request.getEmail());

        try{
            AuthResponse response = authService.signIn(request);
            log.info("로그인 성공: userId={}",response.getUser().getUserId());

            return ResponseEntity.ok(
                    ApiResponse.success("로그인에 성공했습니다.",response)
            );
        } catch (Exception e) {
            log.error("로그인 실패: email={}, error={}", request.getEmail(), e.getMessage());
            throw e;
        }
    }

    // 로그아웃
    @PostMapping("/signout")
    public ResponseEntity<ApiResponse<Object>> signout(HttpServletRequest request) {

        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new CustomException(ErrorCode.AUTH_001);
        }

        String token = authHeader.substring(7);
        String userId;

        try {
            userId = jwtTokenProvider.getUserIdFromToken(token);
            log.info("로그아웃 요청: userId={}", userId);
        } catch (Exception e) {
            log.error("토큰 파싱 실패: {}", e.getMessage());
            throw new CustomException(ErrorCode.AUTH_009);
        }

        try {
            authService.signOut(userId);
            log.info("로그아웃 성공: userId={}", userId);

            return ResponseEntity.ok(
                    ApiResponse.success("로그아웃 완료", null)
            );
        } catch (Exception e) {
            log.error("로그아웃 실패: userId={}, error={}", userId, e.getMessage());
            throw e;
        }
    }

    // 토큰 갱신
    @PostMapping("/refresh-access")
    public ResponseEntity<ApiResponse<TokenResponse>> refreshAccessToken(@Valid @RequestBody TokenRefreshRequest request) {
        log.info("토큰 갱신 요청");

        try{
            TokenResponse response = authService.refreshAccessToken(request);
            log.info("토큰 갱신 성공");

            return ResponseEntity.ok(
              ApiResponse.success("토큰이 갱신되었습니다.", response)
            );
        } catch (Exception e){
            log.error("토큰 갱신 실패: error={}", e.getMessage());
            throw e;
        }
    }

}
