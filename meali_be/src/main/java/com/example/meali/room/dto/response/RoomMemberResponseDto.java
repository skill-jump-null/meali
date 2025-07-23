package com.example.meali.room.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class RoomMemberResponseDto {
    private String userId;
    private String name;
    private String profileImage;
    private LocalDateTime joinedAt;
}