package com.example.meali.user.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.room.entity.Room;
import com.example.meali.room.entity.RoomMember;
import com.example.meali.room.repository.RoomMemberRepository;
import com.example.meali.room.repository.RoomRepository;
import com.example.meali.user.dto.request.auth.PasswordChangeRequest;
import com.example.meali.user.dto.request.profile.AccountDeleteRequest;
import com.example.meali.user.dto.request.profile.ProfileUpdateRequest;
import com.example.meali.user.dto.response.profile.MentoringInfoResponse;
import com.example.meali.user.dto.response.profile.ProfileImageUploadResponse;
import com.example.meali.user.dto.response.profile.ProfileUpdateResponse;
import com.example.meali.user.dto.response.profile.UserProfileResponse;
import com.example.meali.user.entity.Parent;
import com.example.meali.user.entity.Teacher;
import com.example.meali.user.entity.User;
import com.example.meali.user.repository.ParentRepository;
import com.example.meali.user.repository.RefreshTokenRepository;
import com.example.meali.user.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


import com.example.meali.user.repository.UserRepository;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

/**
 * 사용자 관리 관련 비즈니스 로직 처리 서비스
 * - 프로필 조회/수정, 비밀번호 변경, 회원 탈퇴, 멘토링 정보 조회
 */
@Service
@Slf4j
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final ParentRepository parentRepository;
    private final TeacherRepository teacherRepository;
    private final FileUploadService fileUploadeService;
    private final PasswordEncoder passwordEncoder;
    private final RefreshTokenRepository refreshTokenRepository;
    private final RoomMemberRepository roomMemberRepository;
    private final RoomRepository roomRepository;

    // 현재 사용자 프로필 조회
    public UserProfileResponse getUserProfile() {
        User user = getCurrentUser();
        log.info("프로필 조회: userId={}", user.getId());
        
        // 기본 사용자 정보
        UserProfileResponse.UserInfo userInfo = createUserInfo(user);

        if (userInfo == null) {
            log.error("사용자 정보 생성 실패: userId={}", user.getId());
            throw new CustomException(ErrorCode.SERVER_001);
        }

        return new UserProfileResponse(userInfo);
    }

    // 프로필 수정
    @Transactional
    public ProfileUpdateResponse updateProfile(ProfileUpdateRequest request) {
        // 입력값 검증
        if (request == null) {
            throw new CustomException(ErrorCode.USER_002);
        }

        User user = getCurrentUser();
        log.info("프로필 수정 시작: userId={}", user.getId());

        boolean hasChanges = false;

        hasChanges |= updateBasicUserInfo(user, request);

        if ("MENTEE".equals(user.getRole())){
            hasChanges |= updateParentInfo(user, request.getParent());
            hasChanges |= updateTeacherInfo(user, request.getTeacher());
        }

        // 변경사항이 있는 경우에만 저장
        if (hasChanges) {
            User savedUser = userRepository.save(user);
            if (savedUser == null) {
                log.error("사용자 정보 저장 실패: userId={}", user.getId());
                throw new CustomException(ErrorCode.SERVER_001);
            }
            log.info("프로필 수정 완료: userId={}", user.getId());
        } else{
            log.info("프로필 변경사항 없음: userId={}", user.getId());
        }

        // 업데이트된 정보로 응답 생성
        User updatedUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new CustomException(ErrorCode.USER_001));

        return new ProfileUpdateResponse(createUserInfoForUpdate(updatedUser));
    }

    // 프로필 이미지 업로드
    @Transactional
    public ProfileImageUploadResponse uploadProfileImage(MultipartFile imageFile) {
        // 파일 검증
        if (imageFile == null || imageFile.isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }

        User user = getCurrentUser();
        log.info("프로필 이미지 업로드 시작: userId={}", user.getId());

        // 파일 업로드 및 URL 반환
        String imageUrl = fileUploadeService.uploadProfileImage(imageFile, user.getId());

        if (imageUrl == null || imageUrl.trim().isEmpty()) {
            log.error("이미지 URL이 없음: userId={}", user.getId());
            throw new CustomException(ErrorCode.SERVER_001);
        }

        // 사용자 프로필 이미지 URL 업데이트
        user.updateProfileImage(imageUrl);
        User savedUser = userRepository.save(user);

        if (savedUser == null) {
            log.error("프로필 이미지 업데이트 저장 실패: userId={}", user.getId());
            throw new CustomException(ErrorCode.SERVER_001);
        }

        log.info("프로필 이미지 업로드 완료: userId={}, imageUrl={}", user.getId(),imageUrl);

        return new ProfileImageUploadResponse(imageUrl);
    }

    // 비밀번호 변경
    @Transactional
    public void changePassword(PasswordChangeRequest request) {
        // 입력값 검증
        if (request == null) {
            throw new CustomException(ErrorCode.USER_002);
        }
        if (request.getCurrentPassword() == null || request.getCurrentPassword().trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }
        if (request.getNewPassword() == null || request.getNewPassword().trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }

        User user = getCurrentUser();
        log.info("비밀번호 변경 시작: userId={}", user.getId());

        // 현재 비밀번호 확인
        if(!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())){
            throw new CustomException(ErrorCode.USER_005);
        }

        // 새 비밀번호 암호화 -> 저장
        String encodedNewPassword = passwordEncoder.encode(request.getNewPassword());

        if (encodedNewPassword == null || encodedNewPassword.trim().isEmpty()) {
            log.error("비밀번호 암호화 실패: userId={}", user.getId());
            throw new CustomException(ErrorCode.SERVER_001);
        }

        user.updatePassword(encodedNewPassword);
        User savedUser = userRepository.save(user);

        if (savedUser == null) {
            log.error("비밀번호 변경 저장 실패: userId={}", user.getId());
            throw new CustomException(ErrorCode.SERVER_001);
        }

        log.info("비밀번호 변경 완료: userId={}", user.getId());
    }

    // 회원 탈퇴 -> 추후 soft delete 고민ㄱㄱ
    @Transactional
    public void deleteAccount(AccountDeleteRequest request) {
        // 입력값 검증
        if (request == null) {
            throw new CustomException(ErrorCode.USER_002);
        }
        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }

        User user = getCurrentUser();
        log.info("회원 탈퇴 시작: userId={}", user.getId());

        // 비밀번호 확인
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new CustomException(ErrorCode.USER_005);
        }

        // 관련 데이터 삭제 -> 추후 soft delete?
        refreshTokenRepository.deleteByUserId(user.getId());

        // 멘티인 경우 학부모/교사 정보도 삭제
        if ("MENTEE".equals(user.getRole())){
            if(user.getParentId() != null){
                parentRepository.deleteById(user.getParentId());
            }
            if(user.getTeacherId() != null){
                teacherRepository.deleteById(user.getTeacherId());
            }
        }

        userRepository.delete(user);

        log.info("회원 탈퇴 완료: userId={}", user.getId());
    }

    // 참여 중인 멘토링 정보 조회
    public MentoringInfoResponse getMentoringInfo() {
        User user = getCurrentUser();
        log.info("멘토링 정보 조회: userId={}", user.getId());

        // 사용자가 참여 중인 방 목록 조회
        List<RoomMember> roomMembers = roomMemberRepository.findByUserId(user.getId());

        if (roomMembers == null) {
            log.error("방 멤버 조회 실패: userId={}", user.getId());
            throw new CustomException(ErrorCode.SERVER_001);
        }

        List<MentoringInfoResponse.MentoringRoom> mentoringRooms = roomMembers.stream()
                .map(roomMember -> {
                    if (roomMember == null || roomMember.getId() == null) {
                        return null;
                    }

                    Room room = roomRepository.findById(roomMember.getId().getRoomId())
                            .orElse(null);
                    if (room == null) return null;

                    return createMentoringRoomInfo(room);
                })
                .filter(Objects::nonNull)
                .collect(Collectors.toList());

        return new MentoringInfoResponse(mentoringRooms);
    }

    // 현재 인증된 사용자 조회
    private User getCurrentUser(){
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || authentication.getName() == null) {
            throw new CustomException(ErrorCode.USER_001);
        }

        String userId = authentication.getName();

        if (userId == null || userId.trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_001);
        }
        return getUserById(userId);
    }

    /**
     * 사용자 ID로 사용자 조회
     */
    public User getUserById(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_001));
    }

    /**
     * 사용자 권한 확인 (멘토인지 확인)
     */
    public void validateMentorRole(String userId) {
        User user = getUserById(userId);
        if (!"MENTOR".equals(user.getRole())) {
            throw new CustomException(ErrorCode.PROBLEM_003);
        }
    }

    /**
     * 사용자 존재 여부 확인
     */
    public boolean existsById(String userId) {
        return userRepository.existsById(userId);
    }

    // 프로필 조회용 사용자 정보 생성
    private UserProfileResponse.UserInfo createUserInfo(User user){
        UserProfileResponse.ParentInfo parentInfo = null;
        UserProfileResponse.TeacherInfo teacherInfo = null;

        if ("MENTEE".equals(user.getRole())){
            if (user.getParentId() != null){
                Parent parent = parentRepository.findById(user.getParentId()).orElse(null);
                if (parent != null){
                    parentInfo = new UserProfileResponse.ParentInfo(
                            parent.getId(), parent.getName(), parent.getPhoneNumber(), parent.getRelation()
                    );
                }
            }

            if (user.getTeacherId() != null){
                Teacher teacher = teacherRepository.findById(user.getTeacherId()).orElse(null);
                if (teacher != null){
                    teacherInfo = new UserProfileResponse.TeacherInfo(
                            teacher.getId(), teacher.getName(), teacher.getPhoneNumber()
                    );
                }
            }
        }
        return new UserProfileResponse.UserInfo(
                user.getId(),
                user.getEmail(),
                user.getName(),
                user.getProfileImage(),
                user.getPhoneNumber(),
                user.getSchool(),
                user.getGrade(),
                user.getBirth() != null ? user.getBirth().toString() : null,
                user.getSex(),
                user.getRole(),
                parentInfo,
                teacherInfo
        );
    }
    
    // 기본 사용자 정보 업데이트
    private boolean updateBasicUserInfo(User user, ProfileUpdateRequest request) {
        boolean hasChanges = false;

        if (request.getName() != null && !Objects.equals(request.getName(), user.getName())){
            user.updateName(request.getName());
            hasChanges = true;
        }

        if (request.getPhoneNumber() != null && !Objects.equals(request.getPhoneNumber(), user.getPhoneNumber())){
            user.updatePhoneNumber(request.getPhoneNumber());
            hasChanges = true;
        }

        if (request.getSchool() != null && !Objects.equals(request.getSchool(), user.getSchool())) {
            user.updateSchool(request.getSchool());
            hasChanges = true;
        }

        if (request.getGrade() != null && !Objects.equals(request.getGrade(), user.getGrade())) {
            user.updateGrade(request.getGrade());
            hasChanges = true;
        }

        if (request.getBirth() != null) {
            LocalDate newBirth = LocalDate.parse(request.getBirth());
            if (!Objects.equals(newBirth, user.getBirth())) {
                user.updateBirth(newBirth);
                hasChanges = true;
            }
        }

        if (request.getSex() != null && !Objects.equals(request.getSex(), user.getSex())) {
            user.updateSex(request.getSex());
            hasChanges = true;
        }

        return hasChanges;
    }

    // 학부모 정보 업데이트
    private boolean updateParentInfo(User user, ProfileUpdateRequest.ParentUpdateInfo parentUpdate) {
        if (parentUpdate == null || user.getParentId() == null){
            return false;
        }

        Parent parent = parentRepository.findById(user.getParentId())
                .orElseThrow(() -> new CustomException(ErrorCode.USER_002));

        boolean hasChanges = false;

        if (parentUpdate.getName() != null && !Objects.equals(parentUpdate.getName(), parent.getName())){
            parent.updateName(parentUpdate.getName());
            hasChanges = true;
        }

        if (parentUpdate.getPhoneNumber() != null && !Objects.equals(parentUpdate.getPhoneNumber(), parent.getPhoneNumber())) {
            parent.updatePhoneNumber(parentUpdate.getPhoneNumber());
            hasChanges = true;
        }

        if (parentUpdate.getRelation() != null && !Objects.equals(parentUpdate.getRelation(), parent.getRelation())) {
            parent.updateRelation(parentUpdate.getRelation());
            hasChanges = true;
        }

        if (hasChanges) {
            parentRepository.save(parent);
        }

        return hasChanges;
    }

    // 교사 정보 업데이트
    private boolean updateTeacherInfo(User user, ProfileUpdateRequest.TeacherUpdateInfo teacherUpdate) {
        if (teacherUpdate == null || user.getTeacherId() == null) {
            return false;
        }

        Teacher teacher = teacherRepository.findById(user.getTeacherId())
                .orElseThrow(() -> new CustomException(ErrorCode.USER_002));

        boolean hasChanges = false;

        if (teacherUpdate.getName() != null && !Objects.equals(teacherUpdate.getName(), teacher.getName())) {
            teacher.updateName(teacherUpdate.getName());
            hasChanges = true;
        }

        if (teacherUpdate.getPhoneNumber() != null && !Objects.equals(teacherUpdate.getPhoneNumber(), teacher.getPhoneNumber())) {
            teacher.updatePhoneNumber(teacherUpdate.getPhoneNumber());
            hasChanges = true;
        }

        if (hasChanges) {
            Teacher savedTeacher = teacherRepository.save(teacher);
            if (savedTeacher == null) {
                log.error("교사 정보 저장 실패: teacherId={}", teacher.getId());
                throw new CustomException(ErrorCode.SERVER_001);
            }
        }

        return hasChanges;
    }

    // 이메일 중복 검사
    public boolean isEmailExists(String email) {
        if (email == null || email.trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }
        return userRepository.existsByEmail(email);
    }

    // 프로필 수정 응답용 사용자 정보 생성
    private ProfileUpdateResponse.UserInfo createUserInfoForUpdate(User user){
        ProfileUpdateResponse.ParentInfo parentInfo = null;
        ProfileUpdateResponse.TeacherInfo teacherInfo = null;

        if ("MENTEE".equals(user.getRole())){
            if(user.getParentId() != null){
                Parent parent = parentRepository.findById(user.getParentId()).orElse(null);
                if (parent != null){
                    parentInfo = new ProfileUpdateResponse.ParentInfo(
                            parent.getId(), parent.getName(), parent.getPhoneNumber(), parent.getRelation()
                    );
                }
            }
            if (user.getTeacherId() != null){
                Teacher teacher = teacherRepository.findById(user.getTeacherId()).orElse(null);
                if (teacher != null) {
                    teacherInfo = new ProfileUpdateResponse.TeacherInfo(
                            teacher.getId(), teacher.getName(), teacher.getPhoneNumber()
                    );
                }
            }
        }

        return new ProfileUpdateResponse.UserInfo(
                user.getId(),
                user.getEmail(),
                user.getName(),
                user.getProfileImage(),
                user.getPhoneNumber(),
                user.getSchool(),
                user.getGrade(),
                user.getBirth() != null ? user.getBirth().toString() : null,
                user.getSex(),
                user.getRole(),
                parentInfo,
                teacherInfo
        );
    }

    // 멘토링 방 정보 생성 (개선된 버전)
    private MentoringInfoResponse.MentoringRoom createMentoringRoomInfo(Room room) {
        // 방의 모든 멤버 조회
        List<RoomMember> allMembers = roomMemberRepository.findAllByRoomId(room.getId());

        // 멤버들의 사용자 ID 목록 추출
        List<String> userIds = allMembers.stream()
                .map(member -> member.getId().getUserId())  // RoomMemberId에서 userId 추출
                .collect(Collectors.toList());

        // 한 번에 모든 사용자 정보 조회 (N+1 문제 해결)
        List<User> users = userRepository.findAllById(userIds);

        // 역할별로 분리
        MentoringInfoResponse.MentorInfo mentorInfo = null;
        List<MentoringInfoResponse.MenteeInfo> menteeInfos = new ArrayList<>();

        for (User user : users) {
            if ("MENTOR".equals(user.getRole())) {
                mentorInfo = new MentoringInfoResponse.MentorInfo(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getProfileImage()
                );
            } else if ("MENTEE".equals(user.getRole())) {
                menteeInfos.add(new MentoringInfoResponse.MenteeInfo(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getProfileImage()
                ));
            }
        }

        return new MentoringInfoResponse.MentoringRoom(
                room.getId(),
                room.getTitle(),
                room.getParticipantCount(),
                room.getCreatedAt() != null ? room.getCreatedAt().toString() : null,
                room.getExpiredAt() != null ? room.getExpiredAt().toString() : null,
                mentorInfo,
                menteeInfos
        );
    }

    // 관리자용 사용자 프로필 수정
    @Transactional
    public ProfileUpdateResponse updateUserProfile(String userId, ProfileUpdateRequest request) {

        // 입력값 검증
        if (request == null) {
            throw new CustomException(ErrorCode.USER_002);
        }

        log.info("관리자 프로필 수정 시작: targetUserId={}", userId);

        // 대상 사용자 조회
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_001));

        boolean hasChanges = false;

        // 기본 사용자 정보 업데이트 (UserService의 로직 재사용)
        hasChanges |= updateBasicUserInfo(user, request);

        if ("MENTEE".equals(user.getRole())) {
            hasChanges |= updateParentInfo(user, request.getParent());
            hasChanges |= updateTeacherInfo(user, request.getTeacher());
        }

        // 변경사항이 있는 경우에만 저장
        if (hasChanges) {
            User savedUser = userRepository.save(user);
            if (savedUser == null) {
                log.error("사용자 정보 저장 실패: userId={}", userId);
                throw new CustomException(ErrorCode.SERVER_001);
            }
            log.info("관리자 프로필 수정 완료: targetUserId={}", userId);
        } else {
            log.info("프로필 변경사항 없음: targetUserId={}", userId);
        }

        // 업데이트된 정보로 응답 생성
        User updatedUser = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_001));

        return new ProfileUpdateResponse(createUserInfoForUpdate(updatedUser));
    }

}
