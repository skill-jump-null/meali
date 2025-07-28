package com.example.meali.room.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.room.repository.RoomMemberRepository;
import com.example.meali.room.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class RoomValidator {

    private final RoomRepository roomRepository;
    private final RoomMemberRepository roomMemberRepository;

    public void validateRoomMember(String roomId, String userId) {
        if (!roomRepository.existsById(roomId)) {
            throw new CustomException(ErrorCode.ROOM_001);
        }

        if (!roomMemberRepository.existsByRoomIdAndUserId(roomId, userId)) {
            log.info("roomId: {} | userId: {}", roomId, userId);
            throw new CustomException(ErrorCode.ROOM_002);
        }
    }
}
