package com.example.meali.user.dto.response.admin;

import com.example.meali.room.entity.Room;
import com.example.meali.user.entity.User;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 관리자 방 목록 조회 응답 DTO
 * API 명세서: GET /api/admin/rooms
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class AdminRoomListResponse {

    private List<AdminRoomInfo> rooms;
    private PaginationInfo pagination;

    /**
     * 방 정보 DTO
     * Room 엔티티와 멤버 리스트로부터 생성
     */
    @Getter
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @AllArgsConstructor
    @Builder
    public static class AdminRoomInfo {
        private String id;
        private String title;
        private int participantCount;
        private LocalDateTime createdAt;
        private LocalDateTime expiredAt;
        private UserInfo mentor;           // 멘토 (1명)
        private List<UserInfo> mentees;    // 멘티들 (N명)

        /**
         * Room과 멤버 리스트로부터 AdminRoomInfo 생성
         * @param room 방 엔티티
         * @param members 방에 속한 모든 사용자 리스트
         * @return AdminRoomInfo 객체
         */
        public static AdminRoomInfo from(Room room, List<User> members) {
            // 역할별로 멤버 분류 (User.role 필드 활용)
            User mentor = members.stream()
                    .filter(user -> "MENTOR".equals(user.getRole()))
                    .findFirst()
                    .orElse(null);

            List<User> mentees = members.stream()
                    .filter(user -> "MENTEE".equals(user.getRole()))
                    .toList();

            return AdminRoomInfo.builder()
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
     * 사용자 정보 DTO
     * 멘토/멘티 구분 없이 공통으로 사용
     */
    @Getter
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @AllArgsConstructor
    @Builder
    public static class UserInfo {
        private String id;
        private String name;
        private String email;
        private String profileImage;

        /**
         * User 엔티티로부터 UserInfo 생성
         * @param user 사용자 엔티티
         * @return UserInfo 객체
         */
        public static UserInfo from(User user) {
            return UserInfo.builder()
                    .id(user.getId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .profileImage(user.getProfileImage())
                    .build();
        }
    }

    /**
     * 페이징 정보 DTO
     */
    @Getter
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @AllArgsConstructor
    @Builder
    public static class PaginationInfo {
        private int page;
        private int size;
        private long total;
        private int totalPages;

        /**
         * 페이징 정보 생성
         * @param page 현재 페이지
         * @param size 페이지 크기
         * @param total 전체 데이터 수
         * @return PaginationInfo 객체
         */
        public static PaginationInfo of(int page, int size, long total) {
            return PaginationInfo.builder()
                    .page(page)
                    .size(size)
                    .total(total)
                    .totalPages((int) Math.ceil((double) total / size))
                    .build();
        }
    }
}