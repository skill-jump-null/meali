package com.example.meali.user.dto.request.profile;

import io.swagger.v3.oas.annotations.media.Schema;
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
@Schema(description = "프로필 수정 요청")
public class ProfileUpdateRequest {

    @Schema(description = "사용자 이름", example = "홍길동")
    // 이름 (선택적 수정)
    private String name;

    @Schema(description = "전화번호", example = "010-1234-5678")
    // 전화번호 (선택적 수정)
    @Pattern(regexp = "^010-\\d{4}-\\d{4}$", message = "올바른 전화번호 형식이 아닙니다.")
    private String phoneNumber;

    @Schema(description = "학교명", example = "서울고등학교")
    // 학교 (선택적 수정)
    private String school;

    @Schema(description = "학년", example = "1학년")
    // 학년 (선택적 수정)
    private String grade;

    @Schema(description = "생년월일", example = "2000-01-01")
    // 생년월일 (선택적 수정)
    @Pattern(regexp = "^\\d{4}-\\d{2}-\\d{2}$", message = "올바른 생년월일 형식이 아닙니다. (YYYY-MM-DD)")
    private String birth;

    @Schema(description = "성별 (M: 남성, F: 여성)", example = "M")
    // 성별 (선택적 수정)
    @Pattern(regexp = "^[MF]$", message = "성별은 M 또는 F로 입력해주세요.")
    private String sex;

    @Schema(description = "학부모 정보 (멘티인 경우)")
    // 멘티의 경우 학부모 정보 수정 (선택적)
    @Valid
    private ParentUpdateInfo parent;

    @Schema(description = "교사 정보 (멘티인 경우)")
    // 멘티의 경우 교사 정보 수정 (선택적)
    @Valid
    private TeacherUpdateInfo teacher;

    // 학부모 정보 수정 내부 클래스
    @Getter
    @NoArgsConstructor
    @Schema(description = "학부모 정보")
    public static class ParentUpdateInfo {
        @Schema(description = "학부모 이름", example = "홍부모")
        private String name;

        @Schema(description = "학부모 전화번호", example = "010-1234-5678")
        @Pattern(regexp = "^010-\\d{4}-\\d{4}$", message = "올바른 전화번호 형식이 아닙니다.")
        private String phoneNumber;

        @Schema(description = "관계", example = "부")
        private String relation;
    }

    // 교사 정보 수정 내부 클래스
    @Getter
    @NoArgsConstructor
    @Schema(description = "교사 정보")
    public static class TeacherUpdateInfo {
        @Schema(description = "교사 이름", example = "김교사")
        private String name;

        @Schema(description = "교사 전화번호", example = "010-1234-5678")
        @Pattern(regexp = "^010-\\d{4}-\\d{4}$", message = "올바른 전화번호 형식이 아닙니다.")
        private String phoneNumber;
    }
}