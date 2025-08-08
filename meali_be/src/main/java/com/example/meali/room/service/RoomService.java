package com.example.meali.room.service;


import com.example.meali.chat.service.ChatService;
import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.notice.dto.response.NoticeInfo;
import com.example.meali.notice.service.NoticeService;
import com.example.meali.room.dto.RoomInfo;
import com.example.meali.room.dto.response.*;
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
    private final RoomValidator roomValidator;
    private final ChatService chatService;
    private final NoticeService noticeService;
    private final RoomCacheService roomCacheService;

    /**
     * 사용자의 방 ID 목록 조회 (캐싱용)
     */
    public List<String> getUserRoomIds(String userId) {
        List<RoomMember> roomMembers = roomMemberRepository.findByUserId(userId);
        return roomMembers.stream()
                .map(rm -> rm.getRoom().getId())
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public RoomInitResponse getRoomInitData(String roomId, String userId) {
        // 방 멤버 검증
        roomValidator.validateRoomMember(roomId, userId);

        // 방 기본 정보
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new CustomException(ErrorCode.ROOM_001));

        // 공지사항 목록
        List<NoticeInfo> notices = noticeService.getNotices(roomId);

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
    public List<RoomListResponse> getRoomsForUser(String userId, String userRole) {
        log.info("사용자 방 목록 조회 - userId: {}, role: {}", userId, userRole);

        List<Room> rooms = roomRepository.findAllByMembersUserId(userId);

        return rooms.stream()
                .map(room -> buildRoomListResponse(room, userRole))
                .collect(Collectors.toList());
    }

    private RoomListResponse buildRoomListResponse(Room room, String userRole) {
        if ("MENTOR".equals(userRole)) {
            List<MenteeInfo> mentees = getMenteesInRoomOptimized(room.getId());
            return RoomListResponse.forMentor(room, mentees);

        } else if ("MENTEE".equals(userRole)) {
            MentorInfo mentor = getMentorInRoomOptimized(room.getId());
            return RoomListResponse.forMentee(room, mentor);

        } else {
            MentorInfo mentor = getMentorInRoomOptimized(room.getId());
            List<MenteeInfo> mentees = getMenteesInRoomOptimized(room.getId());
            return RoomListResponse.forAdmin(room, mentor, mentees);
        }
    }

    @Transactional(readOnly = true)
    public List<MenteeInfo> getMenteesInRoomOptimized(String roomId) {
        List<User> mentees = roomRepository.findRoomMentees(roomId);

        return mentees.stream()
                .map(MenteeInfo::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MentorInfo getMentorInRoomOptimized(String roomId) {
        return roomRepository.findRoomMember(roomId)
                .map(MentorInfo::from)
                .orElse(null);
    }

    @Transactional(readOnly = true)
    public RoomResponseDto getRoomByIdForUser(String roomId, String userId) {
        log.info("사용자별 방 정보 조회 - roomId: {}, userId: {}", roomId, userId);

        Room room = roomRepository.findByIdAndMembersUserId(roomId, userId)
                .orElseThrow(() -> new CustomException(ROOM_001));
        return RoomResponseDto.from(room);
    }

    public void leaveRoom(String roomId, String userId) {
        Room room = roomRepository.findByIdAndMembersUserId(roomId, userId)
                .orElseThrow(() -> new CustomException(ROOM_001));

        RoomMember member = roomMemberRepository.findByRoomIdAndUserId(roomId, userId)
                .orElseThrow(() -> new CustomException(ROOM_001));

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

    public void validateRoomMember(String roomId, String userId) {
        if (!roomRepository.existsById(roomId))
            throw new CustomException(ErrorCode.ROOM_001);

        if (!roomMemberRepository.existsByRoomIdAndUserId(roomId, userId))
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