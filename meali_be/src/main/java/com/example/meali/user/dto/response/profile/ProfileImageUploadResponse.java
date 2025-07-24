package com.example.meali.user.dto.response.profile;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 프로필 이미지 업로드 응답 DTO
 * 이미지 업로드 성공 시 업로드된 이미지의 URL을 반환
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ProfileImageUploadResponse {

    // 업로드된 프로필 이미지 URL
    private String profileImage;
}