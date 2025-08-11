package com.example.meali.common.dto;

import com.example.meali.room.entity.Room;
import com.example.meali.user.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 방 정보 공통 DTO
 * 다양한 API 응답에서 재사용 가능한 방 정보 표현
 */
@Getter
@Builder
@AllArgsConstructor
public class RoomInfo {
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

    /**
     * Room 엔티티만으로 RoomInfo 생성 (멤버 정보 없음)
     * 
     * @param room 방 엔티티
     * @return RoomInfo 객체 (currentMembers는 빈 리스트)
     */
    public static RoomInfo fromRoomOnly(Room room) {
        return RoomInfo.builder()
                .id(room.getId())
                .title(room.getTitle())
                .participantCount(room.getParticipantCount())
                .createdAt(room.getCreatedAt())
                .expiredAt(room.getExpiredAt())
                .currentMembers(List.of())
                .build();
    }
}