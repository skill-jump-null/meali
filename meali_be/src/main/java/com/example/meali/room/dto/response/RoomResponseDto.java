package com.example.meali.room.dto.response;

import com.example.meali.room.entity.Room;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RoomResponseDto {
    private String roomId;
    private String title;
    private int participantCount;

    public static RoomResponseDto from(Room room) {
        return new RoomResponseDto(
                room.getId().toString(),
                room.getTitle(),
                room.getParticipantCount()
        );
    }
}