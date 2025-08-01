package com.example.meali.user.dto.response.admin;

import com.example.meali.room.entity.Room;
import com.example.meali.user.entity.User;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

// 관리자 방 생성 응답 DTO
// API 명세서: POST /api/admin/rooms
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class AdminRoomCreateResponse {

    private String message;
    private RoomInfo room;

    // 방 생성 결과 정보 DTO
    @Getter
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @AllArgsConstructor
    @Builder
    public static class RoomInfo {
        private String id;
        private String title;
        private int participantCount;
        private LocalDateTime createdAt;
        private LocalDateTime expiredAt;
        private UserInfo mentor;
        private List<UserInfo> mentees;

        /**
         * Room과 멤버 리스트로부터 RoomInfo 생성
         * @param room 생성된 방 엔티티
         * @param members 방에 속한 모든 사용자 리스트
         * @return RoomInfo 객체
         */
        public static RoomInfo from(Room room, List<User> members) {
            // 역할별로 멤버 분류
            User mentor = members.stream()
                    .filter(user -> "MENTOR".equals(user.getRole()))
                    .findFirst()
                    .orElse(null);

            List<User> mentees = members.stream()
                    .filter(user -> "MENTEE".equals(user.getRole()))
                    .toList();

            return RoomInfo.builder()
                    .id(room.getId())
                    .title(room.getTitle())
                    .participantCount(room.getParticipantCount())
                    .createdAt(room.getCreatedAt())
                    .expiredAt(room.getExpiredAt())
                    .mentor(mentor != null ? UserInfo.from(mentor) : null)
                    .mentees(mentees.stream().map(UserInfo::from).toList())
                    .build();
        }
    }

    /**
     * 사용자 정보 DTO (role 포함)
     */
    @Getter
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @AllArgsConstructor
    @Builder
    public static class UserInfo {
        private String id;
        private String name;
        private String email;
        private String role;

        /**
         * User 엔티티로부터 UserInfo 생성 (role 포함)
         * @param user 사용자 엔티티
         * @return UserInfo 객체
         */
        public static UserInfo from(User user) {
            return UserInfo.builder()
                    .id(user.getId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .role(user.getRole())
                    .build();
        }
    }
}