package com.example.meali.room.dto;

import com.example.meali.room.entity.Room;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RoomInfo {
    private String roomId;
    private String title;
    private int participantCount;
    private String createdAt;
    private String expiredAt;

    public static RoomInfo from(Room room) {
        return RoomInfo.builder()
                .roomId(room.getId())
                .title(room.getTitle())
                .participantCount(room.getParticipantCount())
                .createdAt(room.getCreatedAt().toString())
                .expiredAt(room.getExpiredAt().toString())
                .build();
    }
}
