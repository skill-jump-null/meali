package com.example.meali.user.controller;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.common.response.ApiResponse;
import com.example.meali.user.dto.request.auth.SignUpRequest;
import com.example.meali.user.dto.response.auth.AuthResponse;
import com.example.meali.user.entity.User;
import com.example.meali.user.service.AuthService;
import com.example.meali.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

/**
 * 관리자 전용 사용자 관리 API Controller
 * - 관리자 권한으로 회원가입 처리
 */
@Slf4j
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AuthService authService;
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;

    // 관리자 권한 회원가입
    @PostMapping("/users/signup")
    public ResponseEntity<ApiResponse<AuthResponse>> createUser(@Valid @RequestBody SignUpRequest request) {
        log.info("회원가입 요청: email={}, role={}", request.getEmail(),request.getRole());

        try {
            AuthResponse response = authService.signUp(request);
            log.info("회원가입 성공: userId={}, role={}",response.getUser().getUserId(),response.getUser().getRole());

            String message = switch (request.getRole().toUpperCase()){
                case "MENTEE" -> "멘티 회원가입 완료";
                case "MENTOR" -> "멘토 회원가입 완료";
                case "ADMIN" -> "관리자 회원가입 완료";
                default -> "회원가입 완료";
            };

            return ResponseEntity.ok(
                    ApiResponse.success(message, response)
            );
        } catch (Exception e) {
            log.error("회원가입 실패: email={}, role={}, error={}", request.getEmail(), request.getRole(), e.getMessage());
            throw e;
        }
    }
}
