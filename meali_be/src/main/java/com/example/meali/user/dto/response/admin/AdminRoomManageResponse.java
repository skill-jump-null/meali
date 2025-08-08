package com.example.meali.user.dto.response.admin;

import com.example.meali.room.entity.Room;
import com.example.meali.user.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 관리자 방 통합 관리 응답 DTO
 * 방 정보 수정, 멤버 추가/삭제 결과를 포함
 */
@Getter
@Builder
@AllArgsConstructor
public class AdminRoomManageResponse {

    private String message;
    private RoomInfo room;
    private List<MemberInfo> currentMembers;
    private List<MemberInfo> addedMembers;
    private List<MemberInfo> removedMembers;

    /**
     * 방 통합 관리 응답 생성 static factory 메서드
     * 
     * @param room 업데이트된 방 정보
     * @param currentMembers 현재 방 멤버 목록
     * @param addedMembers 추가된 멤버 목록
     * @param removedMembers 삭제된 멤버 목록
     * @return 방 관리 응답 객체
     */
    public static AdminRoomManageResponse of(Room room, List<User> currentMembers, 
                                            List<User> addedMembers, List<User> removedMembers) {
        
        // 처리 결과 메시지 생성
        String message = generateResultMessage(addedMembers.size(), removedMembers.size());
        
        return AdminRoomManageResponse.builder()
                .message(message)
                .room(RoomInfo.from(room, currentMembers))
                .currentMembers(currentMembers.stream()
                        .map(MemberInfo::from)
                        .collect(Collectors.toList()))
                .addedMembers(addedMembers.stream()
                        .map(MemberInfo::from)
                        .collect(Collectors.toList()))
                .removedMembers(removedMembers.stream()
                        .map(MemberInfo::from)
                        .collect(Collectors.toList()))
                .build();
    }

    /**
     * 처리 결과에 따른 메시지 생성
     * 
     * @param addedCount 추가된 멤버 수
     * @param removedCount 삭제된 멤버 수
     * @return 결과 메시지
     */
    private static String generateResultMessage(int addedCount, int removedCount) {
        if (addedCount > 0 && removedCount > 0) {
            return String.format("방 관리 완료 - 멤버 %d명 추가, %d명 삭제", addedCount, removedCount);
        } else if (addedCount > 0) {
            return String.format("방 관리 완료 - 멤버 %d명 추가", addedCount);
        } else if (removedCount > 0) {
            return String.format("방 관리 완료 - 멤버 %d명 삭제", removedCount);
        } else {
            return "방 정보 수정 완료";
        }
    }

    /**
     * 방 정보 내부 클래스
     */
    @Getter
    @Builder
    @AllArgsConstructor
    public static class RoomInfo {
        private String id;
        private String title;
        private int participantCount;
        private LocalDateTime createdAt;
        private LocalDateTime expiredAt;
        private List<MemberInfo> currentMembers;

        /**
         * Room 엔티티와 멤버 목록으로부터 RoomInfo 생성
         * 
         * @param room 방 엔티티
         * @param members 방 멤버 목록
         * @return RoomInfo 객체
         */
        public static RoomInfo from(Room room, List<User> members) {
            return RoomInfo.builder()
                    .id(room.getId())
                    .title(room.getTitle())
                    .participantCount(room.getParticipantCount())
                    .createdAt(room.getCreatedAt())
                    .expiredAt(room.getExpiredAt())
                    .currentMembers(members.stream()
                            .map(MemberInfo::from)
                            .collect(Collectors.toList()))
                    .build();
        }
    }

    /**
     * 멤버 정보 내부 클래스
     */
    @Getter
    @Builder
    @AllArgsConstructor
    public static class MemberInfo {
        private String userId;
        private String name;
        private String email;
        private String role;
        private String school;

        /**
         * User 엔티티로부터 MemberInfo 생성
         * 
         * @param user 사용자 엔티티
         * @return MemberInfo 객체
         */
        public static MemberInfo from(User user) {
            return MemberInfo.builder()
                    .userId(user.getId())
                    .name(user.getName())
                    .email(user.getEmail())
                    .role(user.getRole())
                    .school(user.getSchool())
                    .build();
        }
    }
}