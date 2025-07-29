package com.example.meali.user.dto.response.profile;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 사용자 프로필 조회 응답 DTO
 * 역할에 따라 다른 정보를 포함하는 완전한 프로필 정보
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileResponse {

    private UserInfo user;

    // 사용자 정보 내부 클래스
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserInfo {
        private String userId;
        private String email;
        private String name;
        private String profileImage;
        private String phoneNumber;
        private String school;
        private String grade;
        private String birth;
        private String sex;
        private String role;

        // 멘티인 경우에만 포함되는 학부모 정보
        private ParentInfo parent;

        // 멘티인 경우에만 포함되는 교사 정보
        private TeacherInfo teacher;
    }

    // 학부모 정보 내부 클래스
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ParentInfo {
        private String parentId;
        private String name;
        private String phoneNumber;
        private String relation;
    }

    // 교사 정보 내부 클래스
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TeacherInfo {
        private String teacherId;
        private String name;
        private String phoneNumber;
    }

}
