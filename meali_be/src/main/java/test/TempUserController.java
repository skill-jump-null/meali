package com.example.meali.test;

import com.example.meali.common.response.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * 임시 UserController - JWT 인증 테스트용
 * 나중에 실제 구현으로 교체 예정
 */
@Slf4j
@RestController
@RequestMapping("/test/api/users")
public class TempUserController {

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProfile() {
        log.info("=== /api/users/profile 호출됨 ===");

        // 현재 인증 정보 가져오기
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        Map<String, Object> profileData = new HashMap<>();
        profileData.put("message", "JWT 인증 성공!");
        profileData.put("userId", authentication.getName());
        profileData.put("authorities", authentication.getAuthorities());
        profileData.put("authenticated", authentication.isAuthenticated());

        log.info("인증 정보 - userId: {}, authorities: {}",
                authentication.getName(), authentication.getAuthorities());

        return ResponseEntity.ok(
                ApiResponse.success("프로필 조회 성공 (임시)", profileData)
        );
    }

    @GetMapping("/mentoring-info")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMentoringInfo() {
        log.info("=== /api/users/mentoring-info 호출됨 ===");

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        Map<String, Object> mentoringData = new HashMap<>();
        mentoringData.put("message", "멘토링 정보 조회 성공!");
        mentoringData.put("userId", authentication.getName());
        mentoringData.put("mentoringRooms", "임시 데이터");

        return ResponseEntity.ok(
                ApiResponse.success("멘토링 정보 조회 성공 (임시)", mentoringData)
        );
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<String>> updateProfile() {
        log.info("=== /api/users/profile PUT 호출됨 ===");

        return ResponseEntity.ok(
                ApiResponse.success("프로필 수정 성공 (임시)", "Profile updated")
        );
    }
}