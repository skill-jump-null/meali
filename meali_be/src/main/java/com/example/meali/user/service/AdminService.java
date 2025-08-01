package com.example.meali.user.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.room.entity.Room;
import com.example.meali.room.entity.RoomMember;
import com.example.meali.room.entity.RoomMemberId;
import com.example.meali.room.repository.RoomMemberRepository;
import com.example.meali.room.repository.RoomRepository;
import com.example.meali.user.dto.request.admin.AdminRoomCreateRequest;
import com.example.meali.user.dto.request.admin.AdminRoomMemberRequest;
import com.example.meali.user.dto.response.admin.AdminRoomCreateResponse;
import com.example.meali.user.dto.response.admin.AdminRoomListResponse;
import com.example.meali.user.dto.response.admin.AdminRoomMemberResponse;
import com.example.meali.user.entity.User;
import com.example.meali.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminService {

    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final RoomMemberRepository roomMemberRepository;

    // 전체 방 목록 조회 (페이징) | [GET] /api/admin/rooms
    public AdminRoomListResponse getAllRooms(int page, int size, String status) {
        log.info("전체 방 목록 조회 시작: page={}, size={}, status={}", page, size, status);

        Pageable pageable = PageRequest.of(page, size);
        Page<Room> roomPage;

        // 상태별 조회
        switch (status.toLowerCase()) {
            case "active":
                roomPage = roomRepository.findActiveRooms(LocalDateTime.now(), pageable);
                break;
            case "expired":
                roomPage = roomRepository.findExpiredRooms(LocalDateTime.now(), pageable);
                break;
            default:
                roomPage = roomRepository.findAllByOrderedByCreatedAtDesc(pageable);
                break;
        }

        // Room 정보와 멤버 정보를 함께 조회
        List<AdminRoomListResponse.AdminRoomInfo> roomInfos = roomPage.getContent().stream()
                .map(room -> {
                    // 각 방의 멤버들 조회
                    List<User> members = roomRepository.findRoomMembers(room.getId());
                    return AdminRoomListResponse.AdminRoomInfo.from(room, members);
                })
                .collect(Collectors.toList());

        // 페이징 정보 생성
        AdminRoomListResponse.PaginationInfo paginationInfo =
                AdminRoomListResponse.PaginationInfo.of(page,size, roomPage.getTotalElements());

        log.info("전체 방 목록 조회 완료: 총 {}개 방, {}페이지", roomPage.getTotalElements(), roomPage.getTotalPages());

        return AdminRoomListResponse.builder()
                .rooms(roomInfos)
                .pagination(paginationInfo)
                .build();
    }

    // 새 멘토링 방 생성 | [POST] /api/admin/rooms
    @Transactional
    public AdminRoomCreateResponse createRoom(AdminRoomCreateRequest request) {
        log.info("방 생성 시작: title={}, mentorId={}, menteeCount={}",
                request.getTitle(), request.getMentorId(), request.getMenteeids().size());

        User mentor = userRepository.findById(request.getMentorId())
                .orElseThrow(()->new CustomException(ErrorCode.ADMIN_002));

        // 검증
        if (!"MENTOR".equals(mentor.getRole())) {
            throw new CustomException(ErrorCode.ADMIN_004);
        }
        List<User> mentees = userRepository.findByIdIn(request.getMenteeids());
        if (mentees.size() != request.getMenteeids().size()) {
            throw new CustomException(ErrorCode.ADMIN_003);
        }
        boolean allMentees = mentees.stream()
                .allMatch(user -> "MENTEE".equals(user.getRole()));
        if (!allMentees) {
            throw new CustomException(ErrorCode.ADMIN_003);
        }

        // 방 생성
        Room room = Room.builder()
                .title(request.getTitle())
                .participantCount(1+mentees.size())
                .createdAt(request.getCreatedAt() != null ? request.getCreatedAt() : LocalDateTime.now())
                .expiredAt(request.getExpiredAt())
                .build();
        Room savedRoom = roomRepository.save(room);

        // 방 멤버 추가 (멘토)
        RoomMember mentorMember = RoomMember.builder()
                .id(new RoomMemberId(savedRoom.getId(),mentor.getId()))
                .room(savedRoom)
                .user(mentor)
                .build();
        roomMemberRepository.save(mentorMember);

        // 방 멤버 추가 (멘티들)
        List<RoomMember> menteeMemberList = mentees.stream()
                .map(mentee -> RoomMember.builder()
                        .id(new RoomMemberId(savedRoom.getId(),mentee.getId()))
                        .room(savedRoom)
                        .user(mentee)
                        .build())
                .collect(Collectors.toList());
        roomMemberRepository.saveAll(menteeMemberList);

        // 전체 멤버 리스트 생성
        List<User> allMembers = new ArrayList<>();
        allMembers.add(mentor);
        allMembers.addAll(mentees);

        log.info("방 생성 완료: roomId={}, participantCount={}", savedRoom.getId(), savedRoom.getParticipantCount());

        return AdminRoomCreateResponse.builder()
                .message("멘토링 방 생성")
                .room(AdminRoomCreateResponse.RoomInfo.from(savedRoom,allMembers))
                .build();
    }

    // 방 정보 수정 | [PATCH] /api/admin/rooms/{roomId}
    @Transactional
    public AdminRoomCreateResponse updateRoom(String roomId, AdminRoomCreateRequest request) {
        log.info("방 정보 수정 시작: roomId={}", roomId);

        Room room = roomRepository.findById(roomId)
                .orElseThrow(()->new CustomException(ErrorCode.ADMIN_001));

        boolean hasChanges = false;

        // 만료일 수정
        if(request.getExpiredAt()!=null && !request.getExpiredAt().equals(room.getExpiredAt())) {
            room = Room.builder()
                    .id(room.getId())
                    .title(room.getTitle())
                    .participantCount(room.getParticipantCount())
                    .createdAt(room.getCreatedAt())
                    .expiredAt(request.getExpiredAt())
                    .members(room.getMembers())
                    .build();
            hasChanges = true;
        }

        if(hasChanges) {
            room = roomRepository.save(room);
        }

        // 방 멤버 정보 조회
        List<User> members = roomRepository.findRoomMembers(roomId);

        log.info("방 정보 수정 완료 : roomId={}, hasChanges={}", roomId, hasChanges);

        return AdminRoomCreateResponse.builder()
                .message("방 정보 수정 성공")
                .room(AdminRoomCreateResponse.RoomInfo.from(room, members))
                .build();
    }

    // 방 삭제 | [DELETE] /api/admin/rooms/{roomId}

    @Transactional
    public void deleteRoom(String roomId) {
        log.info("방 삭제 시작: roomId={}", roomId);

        Room room = roomRepository.findById(roomId)
                .orElseThrow(()->new CustomException(ErrorCode.ROOM_001));

        // 방 멤버부터 삭제
        List<RoomMember> members = roomMemberRepository.findAllByRoomId(roomId);
        if(!members.isEmpty()) {
            roomMemberRepository.deleteAll(members);
            log.info("방 멤버 삭제 완료: roomId={}, memberCount={}", roomId, members.size());
        }

        // 방 삭제
        roomRepository.delete(room);
        log.info("방 삭제 완료: roomId={}", roomId);
    }

    // 방에 멤버 추가 | [POST] /api/admin/rooms/{roomId}/members
    @Transactional
    public AdminRoomMemberResponse addRoomMember(String roomId, AdminRoomMemberRequest request) {
        log.info("방 멤버 추가 시작: roomId={}, userCount={}", roomId, request.getUserIds().size());

        // 방 존재 확인
        Room room = roomRepository.findById(roomId)
                .orElseThrow(()->new CustomException(ErrorCode.ROOM_001));

        // 추가할 사용자들 조회
        List<User> usersToAdd = userRepository.findByIdIn(request.getUserIds());
        if(usersToAdd.size() != request.getUserIds().size()) {
            throw new CustomException(ErrorCode.USER_002);
        }

        // 이미 방에 참여 중인 사용자 확인
        List<User> newMembers = usersToAdd.stream()
                .filter(user -> !roomMemberRepository.existsByRoomIdAndUserId(roomId,user.getId()))
                .collect(Collectors.toList());

        if(newMembers.isEmpty()) {
            throw new CustomException(ErrorCode.USER_005);
        }

        // 새 멤버들 방에 추가
        List<RoomMember> roomMembersToAdd = newMembers.stream()
                .map(user -> RoomMember.builder()
                        .id(new RoomMemberId(roomId,user.getId()))
                        .room(room)
                        .user(user)
                        .build())
                .collect(Collectors.toList());
        roomMemberRepository.saveAll(roomMembersToAdd);

        // 방 참여자 수 업데이트
        int newParticipantCount = roomMemberRepository.findAllByRoomId(roomId).size();
        Room updatedRoom = Room.builder()
                .id(room.getId())
                .title(room.getTitle())
                .participantCount(newParticipantCount)
                .createdAt(room.getCreatedAt())
                .expiredAt(room.getExpiredAt())
                .members(room.getMembers())
                .build();
        roomRepository.save(updatedRoom);

        log.info("방 멤버 추가 완료: roomId={}, addedCount={}, totalCount={}",
                roomId, newMembers.size(), newParticipantCount);

        return AdminRoomMemberResponse.builder()
                .message("멤버가 추가되었습니다.")
                .addedMembers(newMembers.stream()
                        .map(AdminRoomMemberResponse.AddedMemberInfo::from)
                        .collect(Collectors.toList()))
                .build();
    }

    // 방에서 멤버 제거 [DELETE] | /api/admin/rooms/{roomId}/members/{userId}
    @Transactional
    public void removeRoomMember(String roomId, String userId) {
        log.info("방 멤버 제거 시작: roomId={}, userId={}", roomId, userId);

        // 방 존재 확인
        Room room = roomRepository.findById(roomId)
                .orElseThrow(()->new CustomException(ErrorCode.ROOM_001));

        // 방에 멤버가 존재하는지 확인
        RoomMember roomMember = roomMemberRepository.findByRoomIdAndUserId(roomId,userId)
                .orElseThrow(()->new CustomException(ErrorCode.ADMIN_006));

        // 방에서 멤버 제거
        roomMemberRepository.delete(roomMember);

        // 방 참여자 수 업데이트
        int newParticipantCount = roomMemberRepository.findAllByRoomId(roomId).size();  // 걍 -1?
        Room updatedRoom = Room.builder()
                .id(room.getId())
                .title(room.getTitle())
                .participantCount(newParticipantCount)
                .createdAt(room.getCreatedAt())
                .expiredAt(room.getExpiredAt())
                .members(room.getMembers())
                .build();
        roomRepository.save(updatedRoom);

        log.info("방 멤버 제거 완료: roomId={}, userId={}, remainingCount={}",
                roomId, userId, newParticipantCount);
    }

    // 사용자 검색 (관리자 기능) | [GET] /api/admin/users/search
    // type: 검색 타입 (name/email/all), role: 역할 필터 (mentor/mentee/admin/all)
    public Page<User> searchUsers(String query, String type, String role, int page, int size) {
        log.info("사용자 검색 시작: query={}, type={}, role={}, page={}, size={}",
                query, type, role, page, size);

        Pageable pageable = PageRequest.of(page, size);
        Page<User> userPage;

        // 역할 필터가 있는 경우
        if (!"all".equalsIgnoreCase(role)) {
            String upperRole = role.toUpperCase();
            if (query != null && !query.trim().isEmpty()) {
                userPage = userRepository.searchByRoleAndKeyword(upperRole, query, pageable);
            } else {
                userPage = userRepository.searchByRole(upperRole, pageable);
            }
        } else {
            // 역할 필터가 없는 경우
            if (query != null && !query.trim().isEmpty()) {
                switch (type.toLowerCase()) {
                    case "name":
                        userPage = userRepository.searchByName(query, pageable);
                        break;
                    case "email":
                        userPage = userRepository.searchByEmail(query, pageable);
                        break;
                    default:
                        userPage = userRepository.searchByNameOrEmail(query, pageable);
                        break;
                }
            } else {
                userPage = userRepository.findAll(pageable);
            }
        }

        log.info("사용자 검색 완료: 총 {}개 사용자", userPage.getTotalElements());
        return userPage;
    }

}
