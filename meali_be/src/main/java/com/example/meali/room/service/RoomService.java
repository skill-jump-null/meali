package com.example.meali.room.service;


import com.example.meali.chat.service.ChatService;
import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.notice.dto.response.NoticeResponseDto;
import com.example.meali.notice.service.NoticeService;
import com.example.meali.room.dto.RoomInfo;
import com.example.meali.room.dto.response.RoomInitResponse;
import com.example.meali.room.dto.response.RoomMemberResponseDto;
import com.example.meali.room.dto.response.RoomResponseDto;
import com.example.meali.room.entity.Room;
import com.example.meali.room.entity.RoomMember;
import com.example.meali.room.repository.RoomMemberRepository;
import com.example.meali.room.repository.RoomRepository;
import com.example.meali.user.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Lazy;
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
    private final RoomValidator roomValidator;
    private final ChatService chatService;
    private final NoticeService noticeService;

    @Transactional(readOnly = true)
    public RoomInitResponse getRoomInitData(String roomId, String userId) {
        // 방 멤버 검증
        roomValidator.validateRoomMember(roomId, userId);

        // 방 기본 정보
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new CustomException(ErrorCode.ROOM_001));

        // 공지사항 목록
        List<NoticeResponseDto> notices = noticeService.getNotices(roomId);

        // 멤버 목록
        List<RoomMemberResponseDto> members = getRoomMembers(roomId, userId);

        // 새로운 채팅 메시지 여부 (간단하게 마지막 읽은 시간 이후 메시지 존재 여부만)
        boolean hasNewChatMessage = chatService.hasNewMessages(roomId, userId);

        return RoomInitResponse.builder()
                .roomInfo(RoomInfo.from(room))
                .notices(notices)
                .members(members)
                .hasNewChatMessage(hasNewChatMessage)
                .build();
    }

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

    /**
     * 방 존재 확인
     */
    public void validateRoomExists(String roomId) {
        if (!roomRepository.existsById(roomId)) {
            throw new CustomException(ErrorCode.ROOM_001);
        }
    }

    /**
     * 방 엔티티 조회
     */
    public Room getRoomById(String roomId) {
        return roomRepository.findById(roomId)
                .orElseThrow(() -> new CustomException(ErrorCode.ROOM_001));
    }
}

