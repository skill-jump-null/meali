package com.example.meali.room.dto.response;

import com.example.meali.room.entity.Room;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class RoomListResponse {
    private String roomId;
    private int participantCount;
    private String createdAt;
    private String expiredAt;
    private List<MenteeInfo> mentees;
    private MentorInfo mentor;

    public static RoomListResponse forMentor(Room room, List<MenteeInfo> mentees) {
        return RoomListResponse.builder()
                .roomId(room.getId())
                .participantCount(room.getParticipantCount())
                .createdAt(room.getCreatedAt().toString())
                .expiredAt(room.getExpiredAt().toString())
                .mentees(mentees)
                .mentor(null)
                .build();
    }

    public static RoomListResponse forMentee(Room room, MentorInfo mentor) {
        return RoomListResponse.builder()
                .roomId(room.getId())
                .participantCount(room.getParticipantCount())
                .createdAt(room.getCreatedAt().toString())
                .expiredAt(room.getExpiredAt().toString())
                .mentees(null)
                .mentor(mentor)
                .build();
    }

    public static RoomListResponse forAdmin(Room room, MentorInfo mentor, List<MenteeInfo> mentees) {
        return RoomListResponse.builder()
                .roomId(room.getId())
                .participantCount(room.getParticipantCount())
                .createdAt(room.getCreatedAt().toString())
                .expiredAt(room.getExpiredAt().toString())
                .mentees(mentees)
                .mentor(mentor)
                .build();
    }
}