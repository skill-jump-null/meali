package com.example.meali.user.controller;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.user.dto.request.auth.PasswordChangeRequest;
import com.example.meali.user.dto.request.profile.AccountDeleteRequest;
import com.example.meali.user.dto.request.profile.ProfileUpdateRequest;
import com.example.meali.user.dto.response.auth.AuthResponse;
import com.example.meali.user.dto.response.profile.MentoringInfoResponse;
import com.example.meali.user.dto.response.profile.ProfileImageUploadResponse;
import com.example.meali.user.dto.response.profile.ProfileUpdateResponse;
import com.example.meali.user.dto.response.profile.UserProfileResponse;
import com.example.meali.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.parameters.RequestBody;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "User", description = "사용자 관련 API")
@SecurityRequirement(name = "Bearer Authentication")
public class UserController {


    private final UserService userService;

    // 현재 사용자 프로필 조회
    @Operation(summary = "현재 사용자 프로필 조회", description = "로그인한 사용자의 프로필 정보를 조회합니다.")
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getProfile(){
        log.info("프로필 조회 요청");

        UserProfileResponse response = userService.getUserProfile();
        log.info("프로필 조회 성공: userId={}",response.getUser().getUserId());

        return ResponseEntity.ok(
                ApiResponse.success("프로필 조회 성공",response)
        );
    }

    // 프로필 정보 수정
    @Operation(summary = "프로필 정보 수정", description = "사용자의 프로필 정보를 수정합니다.")
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<ProfileUpdateResponse>> updateProfile(@Valid @RequestBody ProfileUpdateRequest request) {
        log.info("프로필 수정 요청");

        ProfileUpdateResponse response = userService.updateProfile(request);
        log.info("프로필 수정 성공: userId={}",response.getUser().getUserId());

        return  ResponseEntity.ok(
                ApiResponse.success("프로필 수정 성공",response)
        );
    }

    // 프로필 이미지 업로드
    @Operation(summary = "프로필 이미지 업로드", description = "사용자의 프로필 이미지를 업로드합니다.")
    @PostMapping(value = "/profile/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ProfileImageUploadResponse>> uploadProfileImage(@RequestParam("image") MultipartFile image){
        log.info("프로필 이미지 업로드 요청: fileName",
                image != null ? image.getOriginalFilename() : "null");

        ProfileImageUploadResponse response = userService.uploadProfileImage(image);
        log.info("프로필 이미지 업로드 성공: imageUrl={}",response.getProfileImage());

        return ResponseEntity.ok(
                ApiResponse.success("프로필 이미지 업로드 성공",response)
        );
    }

    // 비밀번호 변경
    @Operation(summary = "비밀번호 변경", description = "사용자의 비밀번호를 변경합니다.")
    @PatchMapping("/password")
    public ResponseEntity<ApiResponse<Object>> changePassword(@Valid @RequestBody PasswordChangeRequest request) {
        log.info("비밀번호 변경 요청");

        userService.changePassword(request);
        log.info("비밀번호 변경 완료");

         return ResponseEntity.ok(
                 ApiResponse.success("비밀번호 변경 성공",null)
         );
    }

    // 회원 탈퇴
    @Operation(summary = "회원 탈퇴", description = "사용자 계정을 삭제합니다.")
    @DeleteMapping("/account")
    public ResponseEntity<ApiResponse<Object>> deleteAccount(
            @Valid @RequestBody AccountDeleteRequest request) {
        log.info("회원 탈퇴 요청");

        userService.deleteAccount(request);
        log.info("회원 탈퇴 완료");

        return ResponseEntity.ok(
                ApiResponse.success("회원 탈퇴 성공",null)
        );
    }

    // 참가 중인 멘토링 조회
    @Operation(summary = "멘토링 정보 조회", description = "사용자가 참가 중인 멘토링 정보를 조회합니다.")
    @GetMapping("/mentoring-info")
    public ResponseEntity<ApiResponse<MentoringInfoResponse>> getMentoringInfo(){
        log.info("멘토링 정보 조회 요청");

        MentoringInfoResponse response = userService.getMentoringInfo();
        log.info("멘토링 정보 조회 완료");

        return ResponseEntity.ok(
                ApiResponse.success("멘토링 정보 조회 성공",response)
        );
    }

}
