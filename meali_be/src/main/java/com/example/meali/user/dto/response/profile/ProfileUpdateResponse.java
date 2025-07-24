package com.example.meali.user.dto.response.profile;

import com.example.meali.user.entity.Parent;
import com.example.meali.user.entity.Teacher;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 프로필 수정 응답 DTO
 * 프로필 수정 성공 시 업데이트된 사용자 정보를 반환
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ProfileUpdateResponse {

    private UserInfo user;

    /**
     * 수정된 사용자 정보 내부 클래스
     */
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
        private ParentInfo parent;
        private TeacherInfo teacher;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ParentInfo{
        private String id;
        private String name;
        private String phoneNumber;
        private String relation;
    }

    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TeacherInfo{
        private String id;
        private String name;
        private String phoneNumber;
    }

}