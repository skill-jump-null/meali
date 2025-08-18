package com.example.meali.user.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.room.entity.Room;
import com.example.meali.room.entity.RoomMember;
import com.example.meali.room.entity.RoomMemberId;
import com.example.meali.room.repository.RoomMemberRepository;
import com.example.meali.room.repository.RoomRepository;
import com.example.meali.chat.repository.ChattingMessageRepository;
import com.example.meali.user.dto.request.admin.AdminRoomCreateRequest;
import com.example.meali.user.dto.request.admin.AdminRoomManageRequest;
import com.example.meali.user.dto.request.profile.ProfileUpdateRequest;
import com.example.meali.user.dto.response.admin.AdminRoomCreateResponse;
import com.example.meali.user.dto.response.admin.AdminRoomListResponse;
import com.example.meali.user.dto.response.admin.AdminRoomManageResponse;
import com.example.meali.user.dto.response.profile.ProfileUpdateResponse;
import com.example.meali.user.entity.User;
import com.example.meali.user.repository.ParentRepository;
import com.example.meali.user.repository.RefreshTokenRepository;
import com.example.meali.user.repository.TeacherRepository;
import com.example.meali.user.repository.UserRepository;
import jakarta.validation.Valid;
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
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminService {

    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final RoomMemberRepository roomMemberRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final ParentRepository parentRepository;
    private final TeacherRepository teacherRepository;
    private final UserService userService;
    private final ChattingMessageRepository chattingMessageRepository;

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
        log.info("방 생성 시작: mentorId={}, menteeCount={}",
                request.getMentorId(), request.getMenteeids().size());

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

        if (request.getExpiredAt() != null) {
            LocalDateTime createdAt = request.getCreatedAt() != null ? request.getCreatedAt() :
                    LocalDateTime.now();

            // 만료일이 생성일보다 빠른지 검증
            if (request.getExpiredAt().isBefore(createdAt)) {
                throw new CustomException(ErrorCode.ROOM_003);
            }

            // 만료일이 현재 시간보다 빠른지 검증 (과거 날짜 방지)
            if (request.getExpiredAt().isBefore(LocalDateTime.now())) {
                throw new CustomException(ErrorCode.ROOM_004);
            }
        }

        // 방 생성
        Room room = Room.builder()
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

        // 1. 채팅 메시지 bulk soft delete (CASCADE 대신 수동 처리)
        chattingMessageRepository.softDeleteByRoomId(roomId);
        log.info("채팅 메시지 soft delete 완료: roomId={}", roomId);

        // 2. 방 멤버 bulk soft delete
        roomMemberRepository.softDeleteByRoomId(roomId);

        // 3. 방 삭제 (Notice는 CASCADE로 자동 soft delete)
        roomRepository.delete(room);
        log.info("방 삭제 완료: roomId={}", roomId);
    }

    /**
     * 방 통합 관리 (만료일 수정, 멘티 리스트 전체 교체)
     * [PUT] /api/admin/rooms/{roomId}
     * 
     * @param roomId 방 ID
     * @param request 통합 관리 요청 (만료일, 새로운 멘티 목록)
     * @return 방 관리 결과 응답
     */
    @Transactional
    public AdminRoomManageResponse updateRoom(String roomId, AdminRoomManageRequest request) {
        log.info("방 통합 관리 시작: roomId={}, expiredAt={}, menteeCount={}",
                roomId, request.getExpiredAt(), request.getMenteeIds().size());

        // 1. 방 존재 확인
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new CustomException(ErrorCode.ROOM_001));

        // 2. 현재 방의 모든 멤버 조회
        List<RoomMember> currentMembers = roomMemberRepository.findAllByRoomId(roomId);
        
        // 3. 현재 멘토와 멘티 분리
        User mentor = currentMembers.stream()
                .map(RoomMember::getUser)
                .filter(user -> "MENTOR".equals(user.getRole()))
                .findFirst()
                .orElseThrow(() -> new CustomException(ErrorCode.ROOM_001));

        List<String> currentMenteeIds = currentMembers.stream()
                .filter(member -> "MENTEE".equals(member.getUser().getRole()))
                .map(member -> member.getUser().getId())
                .collect(Collectors.toList());

        // 4. 새로운 멘티 목록 검증
        List<String> newMenteeIds = request.getMenteeIds();
        List<User> newMentees = new ArrayList<>();
        
        if (!newMenteeIds.isEmpty()) {
            newMentees = userRepository.findByIdIn(newMenteeIds);
            if (newMentees.size() != newMenteeIds.size()) {
                throw new CustomException(ErrorCode.ADMIN_003);
            }
            
            boolean allMentees = newMentees.stream()
                    .allMatch(user -> "MENTEE".equals(user.getRole()));
            if (!allMentees) {
                throw new CustomException(ErrorCode.ADMIN_003);
            }
        }

        // 5. 차집합 계산으로 변경 사항 파악
        List<String> menteesToRemove = currentMenteeIds.stream()
                .filter(id -> !newMenteeIds.contains(id))
                .collect(Collectors.toList());

        List<String> menteesToAdd = newMenteeIds.stream()
                .filter(id -> !currentMenteeIds.contains(id))
                .collect(Collectors.toList());

        // 6. 삭제할 멘티들 제거
        List<User> removedMembers = new ArrayList<>();
        if (!menteesToRemove.isEmpty()) {
            List<RoomMember> membersToDelete = currentMembers.stream()
                    .filter(member -> menteesToRemove.contains(member.getUser().getId()))
                    .collect(Collectors.toList());
            
            removedMembers = membersToDelete.stream()
                    .map(RoomMember::getUser)
                    .collect(Collectors.toList());
            
            roomMemberRepository.deleteAll(membersToDelete);
            log.info("멘티 삭제 완료: roomId={}, removedCount={}", roomId, removedMembers.size());
        }

        // 7. 추가할 멘티들 추가
        List<User> addedMembers = new ArrayList<>();
        if (!menteesToAdd.isEmpty()) {
            List<User> usersToAdd = newMentees.stream()
                    .filter(user -> menteesToAdd.contains(user.getId()))
                    .collect(Collectors.toList());

            for (User user : usersToAdd) {
                // 기존에 존재하는 멤버인지 확인 (deleted=true인 경우 포함)
                // 삭제된 멤버도 조회하려면 별도 쿼리 필요
                Optional<RoomMember> existingMember = roomMemberRepository.findByRoomIdAndUserIdIncludingDeleted(roomId, user.getId());

                if (existingMember.isPresent()) {
                    // 이미 존재하면 deleted=false로 복구
                    RoomMember member = existingMember.get();
                    member.restore(); // BaseEntity의 restore 메서드 사용
                    roomMemberRepository.save(member);
                } else {
                    // 새로 생성
                    RoomMember newMember = RoomMember.builder()
                            .id(new RoomMemberId(roomId, user.getId()))
                            .room(room)
                            .user(user)
                            .build();
                    roomMemberRepository.save(newMember);
                }
                addedMembers.add(user);
            }
            log.info("멘티 추가 완료: roomId={}, addedCount={}", roomId, addedMembers.size());
        }

        // 8. 방 정보 업데이트 (멘토 1명 + 최종 멘티 수)
        int newParticipantCount = 1 + newMenteeIds.size();
        room.updateRoomInfo(request.getExpiredAt(), newParticipantCount);

        // 9. 변경사항 저장 및 응답 생성
        Room savedRoom = roomRepository.save(room);
        List<User> finalMembers = new ArrayList<>();
        finalMembers.add(mentor);
        finalMembers.addAll(newMentees);

        log.info("방 통합 관리 완료: roomId={}, totalMembers={}, addedCount={}, removedCount={}", 
                roomId, finalMembers.size(), addedMembers.size(), removedMembers.size());

        return AdminRoomManageResponse.of(savedRoom, finalMembers, addedMembers, removedMembers);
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

    // 관리자용 사용자 리스트 삭제
    @Transactional
    public void deleteUsers(List<String> userIds){

        log.info("관리자 사용자 삭제 시작: userCount={}", userIds.size());
        for(String userId : userIds){
            User user = userRepository.findById(userId)
                    .orElseThrow(()->new CustomException(ErrorCode.USER_001));

            log.info("사용자 삭제 처리 중 : userId={}, role={}", userId, user.getRole());

            // 관련 데이터 삭제
            refreshTokenRepository.deleteByUserId(userId);

            // 멘티인 경우 학부모/교사 정보도 삭제
            if ("MENTEE".equals(user.getRole())) {
                if (user.getParentId() != null) {
                    parentRepository.deleteById(user.getParentId());
                    log.info("학부모 삭제 완료 parentId={}", user.getParentId());
                }
                if (user.getTeacherId() != null) {
                    teacherRepository.deleteById(user.getTeacherId());
                    log.info("교사 삭제 완료 teahcerId={}", user.getTeacherId());
                }
            }
            
            // 방 멤버 관계 삭제
            List<RoomMember> roomMembers = roomMemberRepository.findByUserId(userId);
            if (!roomMembers.isEmpty()) {
                roomMemberRepository.deleteAll(roomMembers);
                log.info("방 멤버 관계 삭제 완료");
            }
            
            // 사용자 삭ㅈ
            userRepository.deleteById(userId);
            log.info("사용자 삭제 완료 : userId={}", userId);
        }

        log.info("사요자 삭제 완료 : userCount={}", userIds.size());
    }

    // 관리자용 사용자 프로필 수정
    @Transactional
    public ProfileUpdateResponse updateUserProfile(String userId, ProfileUpdateRequest request) {

        log.info("관리자 프로필 수정 시작: targetUserId={}", userId);

        // 대상 사용자 존재 확인
        if (!userRepository.existsById(userId)) {
            throw new CustomException(ErrorCode.USER_001);
        }

        // UserService의 updateUserProfile 호출
        ProfileUpdateResponse response = userService.updateUserProfile(userId, request);

        log.info("관리자 프로필 수정 완료: targetUserId={}", userId);

        return response;
    }


}
