package com.example.meali.user.dto.request.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
//import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonIgnore;

/**
 * 회원가입 요청 DTO
 * 역할별(멘토/멘티/관리자) 회원가입을 처리하는 통합 요청 객체
 */
@Getter
@NoArgsConstructor
public class SignUpRequest {

    @NotBlank(message = "이메일을 입력해주세요.")
    @Email(message = "올바른 이메일 형식이 아닙니다.")
    private String email;

    @NotBlank(message = "비밀번호를 입력해주세요.")
    @Pattern(
            regexp = "^(?=.*[A-Za-z])(?=.*\\d)(?=.*[@$!%*#?&])[A-Za-z\\d@$!%*#?&]{8,}$",
            message = "비밀번호는 8자 이상, 영문/숫자/특수문자를 포함해야 합니다."
    )
    private String password;

    @NotBlank(message = "이름을 입력해주세요.")
    private String name;

    @Pattern(regexp = "^010-\\d{4}-\\d{4}$", message = "올바른 전화번호 형식이 아닙니다.")
    private String phoneNumber;

    private String school;

    private String grade;

    @Pattern(regexp = "^\\d{4}-\\d{2}-\\d{2}$", message = "올바른 생년월일 형식이 아닙니다. (YYYY-MM-DD)")
    private String birth;

    @Pattern(regexp = "^[MF]$", message = "성별은 M 또는 F로 입력해주세요.")
    private String sex;

    @NotBlank(message = "역할을 선택해주세요.")
    @Pattern(regexp = "^(MENTOR|MENTEE|ADMIN)$", message = "역할은 MENTOR, MENTEE, ADMIN 중 하나여야 합니다.")
    private String role;

    // 멘티의 경우 필요한 학부모 정보
    @Valid
    private ParentInfo parent;

    // 멘티의 경우 필요한 교사 정보
    @Valid
    private TeacherInfo teacher;

    /**
     * 학부모 정보 내부 클래스
     */
    @Getter
    @NoArgsConstructor
    public static class ParentInfo {
        @NotBlank(message = "학부모 이름을 입력해주세요.")
        private String name;

        @NotBlank(message = "학부모 전화번호를 입력해주세요.")
        @Pattern(regexp = "^010-\\d{4}-\\d{4}$", message = "올바른 전화번호 형식이 아닙니다.")
        private String phoneNumber;

        @NotBlank(message = "학부모와의 관계를 입력해주세요.")
        private String relation;
    }

    /**
     * 교사 정보 내부 클래스
     */
    @Getter
    @NoArgsConstructor
    public static class TeacherInfo {
        @NotBlank(message = "교사 이름을 입력해주세요.")
        private String name;

        @NotBlank(message = "교사 전화번호를 입력해주세요.")
        @Pattern(regexp = "^010-\\d{4}-\\d{4}$", message = "올바른 전화번호 형식이 아닙니다.")
        private String phoneNumber;
    }

    /**
     * 멘티 회원가입 여부 확인
     */
    @JsonIgnore
    public boolean isMentee() {
        return "MENTEE".equals(role);
    }

    /**
     * 멘토 회원가입 여부 확인
     */
    @JsonIgnore
    public boolean isMentor() {
        return "MENTOR".equals(role);
    }

    /**
     * 관리자 회원가입 여부 확인
     */
    @JsonIgnore
    public boolean isAdmin() {
        return "ADMIN".equals(role);
    }
}