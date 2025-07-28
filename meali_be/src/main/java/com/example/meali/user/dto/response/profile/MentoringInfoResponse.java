package com.example.meali.user.dto.response.profile;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 참여 중인 멘토링 정보 응답 DTO
 * 사용자가 현재 참여하고 있는 모든 멘토링 방 정보를 포함
 */
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class MentoringInfoResponse {

    // 참여 중인 멘토링 방 목록
    private List<MentoringRoom> mentoringRooms;

    // 멘토링 방 정보 내부 클래스
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MentoringRoom {
        private String roomId;
        private String title;
        private int participantCount;
        private String createdAt;  // ISO 8601 형식 (yyyy-MM-ddTHH:mm:ssZ)
        private String expiredAt;   // ISO 8601 형식 (yyyy-MM-ddTHH:mm:ssZ)

        // 멘토 정보
        private MentorInfo mentor;

        // 멘티 목록
        private List<MenteeInfo> mentees;
    }

    // 멘토 정보 내부 클래스
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MentorInfo {
        private String userId;
        private String name;
        private String email;
        private String profileImage;
    }


    // 멘티 정보 내부 클래스
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MenteeInfo {
        private String userId;
        private String name;
        private String email;
        private String profileImage;
    }
}