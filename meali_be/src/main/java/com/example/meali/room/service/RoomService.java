package com.example.meali.room.service;


import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.room.dto.response.RoomMemberResponseDto;
import com.example.meali.room.dto.response.RoomResponseDto;
import com.example.meali.room.entity.Room;
import com.example.meali.room.entity.RoomMember;
import com.example.meali.room.repository.RoomMemberRepository;
import com.example.meali.room.repository.RoomRepository;
import com.example.meali.user.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

import static com.example.meali.common.exception.ErrorCode.ROOM_001;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class RoomService {

    private final RoomRepository roomRepository;
    private final RoomMemberRepository roomMemberRepository;


    @Transactional(readOnly = true)
    public List<RoomResponseDto> getRooms(String userId) {
        List<Room> rooms = roomRepository.findAllByMembersUserId(userId);
        return rooms.stream()
                .map(RoomResponseDto::from)
                .collect(Collectors.toList());
    }
    @Transactional(readOnly = true)
    public RoomResponseDto getRoomByIdForUser(String roomId, String userId) {
        log.info("Fetching rooms for user: {}", userId);

        Room room = roomRepository.findByIdAndMembersUserId(roomId, userId)
                .orElseThrow(() -> new CustomException(ROOM_001));
        return RoomResponseDto.from(room);
    }

    public void leaveRoom(String roomId, String userId) {
        Room room = roomRepository.findByIdAndMembersUserId(roomId, userId)
                .orElseThrow(() -> new CustomException(ROOM_001));

        RoomMember member = roomMemberRepository.findByRoomIdAndUserId(roomId, userId)
                .orElseThrow(() -> new CustomException(ROOM_001)); // 또는 MEMBER_NOT_FOUND 에러코드 가능

        roomMemberRepository.delete(member);

        room.removeMember(member);
    }
    @Transactional(readOnly = true)
    public List<RoomMemberResponseDto> getRoomMembers(String roomId, String userId) {
        roomRepository.findByIdAndMembersUserId(roomId, userId)
                .orElseThrow(() -> new CustomException(ROOM_001));

        List<RoomMember> members = roomMemberRepository.findAllByRoomId(roomId);

        return members.stream()
                .map(m -> new RoomMemberResponseDto(
                        m.getUser().getId(),
                        m.getUser().getName(),
                        m.getUser().getProfileImage(),
                        m.getRoom().getCreatedAt()
                ))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<RoomMember> getRoomMembers(String roomId) {
        return roomMemberRepository.findAllByRoomId(roomId);
    }

    public void validateRoomMember(String roomId, String userId){
        if(!roomRepository.existsById(roomId))
            throw new CustomException(ErrorCode.ROOM_001);

        if(!roomMemberRepository.existsByRoomIdAndUserId(roomId, userId))
                throw new CustomException(ErrorCode.ROOM_002);
    }
}

