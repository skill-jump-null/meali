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
import com.example.meali.user.dto.request.admin.AdminRoomManageRequest;
import com.example.meali.user.dto.response.admin.AdminRoomCreateResponse;
import com.example.meali.user.dto.response.admin.AdminRoomListResponse;
import com.example.meali.user.dto.response.admin.AdminRoomMemberResponse;
import com.example.meali.user.dto.response.admin.AdminRoomManageResponse;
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
                roomPage = roomRepository.findAllByOrderByCreatedAtDesc(pageable);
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

    /**
     * 방 통합 관리 (만료일 수정, 멤버 추가/삭제를 한 번에 처리)
     * [PUT] /api/admin/rooms/{roomId}
     * 
     * @param roomId 방 ID
     * @param request 통합 관리 요청 (만료일, 추가할 멘티 목록, 삭제할 멘티 목록)
     * @return 방 관리 결과 응답
     */
    @Transactional
    public AdminRoomManageResponse manageRoom(String roomId, AdminRoomManageRequest request) {
        log.info("방 통합 관리 시작: roomId={}, hasExpiredAtUpdate={}, addCount={}, removeCount={}",
                roomId, request.hasExpiredAtUpdate(), 
                request.hasMemberAddition() ? request.getAddMenteeIds().size() : 0,
                request.hasMemberRemoval() ? request.getRemoveMenteeIds().size() : 0);

        // 1. 최소 하나의 작업이 포함되어야 함
        if (!request.hasAnyOperation()) {
            throw new CustomException(ErrorCode.USER_002); // 잘못된 입력값
        }

        // 2. 방 존재 확인
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new CustomException(ErrorCode.ROOM_001));

        // 3. 만료일 수정 처리
        Room updatedRoom = room;
        if (request.hasExpiredAtUpdate()) {
            updatedRoom = updateRoomExpiredAt(room, request.getExpiredAt());
            log.info("방 만료일 수정 완료: roomId={}, newExpiredAt={}", roomId, request.getExpiredAt());
        }

        // 4. 멤버 삭제 처리 (추가보다 먼저 수행)
        List<User> removedMembers = new ArrayList<>();
        if (request.hasMemberRemoval()) {
            removedMembers = removeRoomMembers(roomId, request.getRemoveMenteeIds());
            log.info("방 멤버 삭제 완료: roomId={}, removedCount={}", roomId, removedMembers.size());
        }

        // 5. 멤버 추가 처리
        List<User> addedMembers = new ArrayList<>();
        if (request.hasMemberAddition()) {
            addedMembers = addRoomMembersInternal(roomId, request.getAddMenteeIds());
            log.info("방 멤버 추가 완료: roomId={}, addedCount={}", roomId, addedMembers.size());
        }

        // 6. 방 참여자 수 업데이트 (멤버 변경이 있는 경우만)
        if (!removedMembers.isEmpty() || !addedMembers.isEmpty()) {
            int newParticipantCount = roomMemberRepository.findAllByRoomId(roomId).size();
            updatedRoom = Room.builder()
                    .id(updatedRoom.getId())
                    .title(updatedRoom.getTitle())
                    .participantCount(newParticipantCount)
                    .createdAt(updatedRoom.getCreatedAt())
                    .expiredAt(updatedRoom.getExpiredAt())
                    .members(updatedRoom.getMembers())
                    .build();
            updatedRoom = roomRepository.save(updatedRoom);
            log.info("방 참여자 수 업데이트 완료: roomId={}, newCount={}", roomId, newParticipantCount);
        }

        // 7. 현재 방 멤버 목록 조회
        List<User> currentMembers = roomRepository.findRoomMembers(roomId);

        log.info("방 통합 관리 완료: roomId={}, totalMembers={}", roomId, currentMembers.size());

        // 8. 응답 생성
        return AdminRoomManageResponse.of(updatedRoom, currentMembers, addedMembers, removedMembers);
    }

    /**
     * 방 만료일 업데이트 헬퍼 메서드
     * @param room 기존 방 정보
     * @param newExpiredAt 새로운 만료일
     * @return 업데이트된 방 정보
     */
    private Room updateRoomExpiredAt(Room room, LocalDateTime newExpiredAt) {
        Room updatedRoom = Room.builder()
                .id(room.getId())
                .title(room.getTitle())
                .participantCount(room.getParticipantCount())
                .createdAt(room.getCreatedAt())
                .expiredAt(newExpiredAt)
                .members(room.getMembers())
                .build();
        return roomRepository.save(updatedRoom);
    }

    /**
     * 방에서 여러 멤버 삭제 헬퍼 메서드
     * @param roomId 방 ID
     * @param userIdsToRemove 삭제할 사용자 ID 목록
     * @return 실제로 삭제된 사용자 목록
     */
    private List<User> removeRoomMembers(String roomId, List<String> userIdsToRemove) {
        List<User> removedUsers = new ArrayList<>();
        
        for (String userId : userIdsToRemove) {
            // 방에 멤버가 존재하는지 확인 후 삭제
            roomMemberRepository.findByRoomIdAndUserId(roomId, userId)
                    .ifPresent(roomMember -> {
                        roomMemberRepository.delete(roomMember);
                        removedUsers.add(roomMember.getUser());
                        log.debug("멤버 삭제: roomId={}, userId={}", roomId, userId);
                    });
        }
        
        return removedUsers;
    }

    /**
     * 방에 여러 멤버 추가 헬퍼 메서드
     * @param roomId 방 ID
     * @param userIdsToAdd 추가할 사용자 ID 목록
     * @return 실제로 추가된 사용자 목록
     */
    private List<User> addRoomMembersInternal(String roomId, List<String> userIdsToAdd) {
        // 방 정보 조회
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new CustomException(ErrorCode.ROOM_001));

        // 추가할 사용자들 조회 및 검증
        List<User> usersToAdd = userRepository.findByIdIn(userIdsToAdd);
        if (usersToAdd.size() != userIdsToAdd.size()) {
            log.warn("일부 사용자를 찾을 수 없음: 요청={}, 조회={}", userIdsToAdd.size(), usersToAdd.size());
            // 존재하지 않는 사용자 ID가 있어도 예외 발생시키지 않고 계속 진행
        }

        // 멘티 역할 검증 (멘토는 추가하지 않음)
        List<User> menteesToAdd = usersToAdd.stream()
                .filter(user -> "MENTEE".equals(user.getRole()))
                .collect(Collectors.toList());

        if (menteesToAdd.size() != usersToAdd.size()) {
            log.warn("멘티가 아닌 사용자 제외: 전체={}, 멘티={}", usersToAdd.size(), menteesToAdd.size());
        }

        // 이미 방에 참여 중인 멘티 제외
        List<User> newMembers = menteesToAdd.stream()
                .filter(user -> !roomMemberRepository.existsByRoomIdAndUserId(roomId, user.getId()))
                .collect(Collectors.toList());

        if (newMembers.isEmpty()) {
            log.info("추가할 새로운 멤버가 없음: roomId={}", roomId);
            return new ArrayList<>();
        }

        // 새 멤버들 방에 추가
        List<RoomMember> roomMembersToAdd = newMembers.stream()
                .map(user -> RoomMember.builder()
                        .id(new RoomMemberId(roomId, user.getId()))
                        .room(room)
                        .user(user)
                        .build())
                .collect(Collectors.toList());
        roomMemberRepository.saveAll(roomMembersToAdd);

        log.debug("방에 멤버 추가 완료: roomId={}, addedCount={}", roomId, newMembers.size());
        return newMembers;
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
