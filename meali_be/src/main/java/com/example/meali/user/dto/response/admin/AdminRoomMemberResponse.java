package com.example.meali.user.dto.response.admin;

import com.example.meali.user.entity.User;
import lombok.*;

import java.util.List;

/**
 * 방 멤버 추가 응답 DTO
 * API 명세서: POST /api/admin/rooms/{roomId}/members
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class AdminRoomMemberResponse {

    private String message;
    private List<AddedMemberInfo> addedMembers;

    /**
     * 추가된 멤버 정보 DTO
     */
    @Getter
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @AllArgsConstructor
    @Builder
    public static class AddedMemberInfo {
        private String id;
        private String name;
        private String email;
        private String profileImage;
        private String phoneNumber;
        private String school;
        private String grade;
        private String role;

        /**
         * User 엔티티로부터 AddedMemberInfo 생성
         * 방 멤버 추가 시 상세 정보 포함
         * @param user 추가된 사용자 엔티티
         * @return AddedMemberInfo 객체
         */
        public static AddedMemberInfo from(User user) {
            return AddedMemberInfo.builder()
                    .id(user.getId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .profileImage(user.getProfileImage())
                    .phoneNumber(user.getPhoneNumber())
                    .school(user.getSchool())
                    .grade(user.getGrade())
                    .role(user.getRole())
                    .build();
        }
    }
}