package com.example.meali.user.dto.request.profile;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 프로필 수정 요청 DTO
 * 사용자의 기본 정보를 수정할 때 사용
 * 역할(role)과 이메일은 수정 불가능
 * 멘티의 경우 학부모/교사 정보도 수정 가능
 */
@Getter
@NoArgsConstructor
public class ProfileUpdateRequest {

    // 이름 (선택적 수정)
    private String name;

    // 전화번호 (선택적 수정)
    @Pattern(regexp = "^010-\\d{4}-\\d{4}$", message = "올바른 전화번호 형식이 아닙니다.")
    private String phoneNumber;

    // 학교 (선택적 수정)
    private String school;

    // 학년 (선택적 수정)
    private String grade;

    // 생년월일 (선택적 수정)
    @Pattern(regexp = "^\\d{4}-\\d{2}-\\d{2}$", message = "올바른 생년월일 형식이 아닙니다. (YYYY-MM-DD)")
    private String birth;

    // 성별 (선택적 수정)
    @Pattern(regexp = "^[MF]$", message = "성별은 M 또는 F로 입력해주세요.")
    private String sex;

    // 멘티의 경우 학부모 정보 수정 (선택적)
    @Valid
    private ParentUpdateInfo parent;

    // 멘티의 경우 교사 정보 수정 (선택적)
    @Valid
    private TeacherUpdateInfo teacher;

    // 학부모 정보 수정 내부 클래스
    @Getter
    @NoArgsConstructor
    public static class ParentUpdateInfo {
        private String name;

        @Pattern(regexp = "^010-\\d{4}-\\d{4}$", message = "올바른 전화번호 형식이 아닙니다.")
        private String phoneNumber;

        private String relation;
    }

    // 교사 정보 수정 내부 클래스
    @Getter
    @NoArgsConstructor
    public static class TeacherUpdateInfo {
        private String name;

        @Pattern(regexp = "^010-\\d{4}-\\d{4}$", message = "올바른 전화번호 형식이 아닙니다.")
        private String phoneNumber;
    }
}