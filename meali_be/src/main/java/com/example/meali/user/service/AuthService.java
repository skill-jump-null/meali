package com.example.meali.user.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.common.security.JwtTokenProvider;
import com.example.meali.common.security.TokenGenerator;
import com.example.meali.room.service.RoomCacheService;
import com.example.meali.room.service.RoomService;
import com.example.meali.user.dto.request.auth.SignInRequest;
import com.example.meali.user.dto.request.auth.SignUpRequest;
import com.example.meali.user.dto.request.auth.TokenRefreshRequest;
import com.example.meali.user.dto.response.auth.AuthResponse;
import com.example.meali.user.dto.response.auth.TokenResponse;
import com.example.meali.user.entity.Parent;
import com.example.meali.user.entity.RefreshToken;
import com.example.meali.user.entity.Teacher;
import com.example.meali.user.entity.User;
import com.example.meali.user.repository.ParentRepository;
import com.example.meali.user.repository.RefreshTokenRepository;
import com.example.meali.user.repository.TeacherRepository;
import com.example.meali.user.repository.UserRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 인증 관련 비즈니스 로직 처리 서비스
 * - 회원가입, 로그인, 토큰 갱신, 로그아웃 처리
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuthService {

    private final UserRepository userRepository;
    private final ParentRepository parentRepository;
    private final TeacherRepository teacherRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final RoomService roomService;
    private final RoomCacheService roomCacheService;

    // Redis 기반 토큰 관리 (새로운 방식)
    private final RedisTokenService redisTokenService;
    private final TokenGenerator tokenGenerator;

    /**
     * 로그인 처리
     */
    @Transactional
    public AuthResponse signIn(SignInRequest request) {
        log.info("로그인 시도: email={}", request.getEmail());

        // 입력값 검증
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }
        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }

        // 사용자 조회 및 비밀번호 검증
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_005));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new CustomException(ErrorCode.AUTH_005);
        }

        // 토큰 생성을 위한 사전 검증
        if (user.getId() == null || user.getId().trim().isEmpty()) {
            log.error("사용자 ID가 없음: email={}", request.getEmail());
            throw new CustomException(ErrorCode.USER_010);
        }
        if (user.getRole() == null || user.getRole().trim().isEmpty()) {
            log.error("사용자 역할이 없음: userId={}", user.getId());
            throw new CustomException(ErrorCode.USER_011);
        }

        // JWT 토큰 생성
        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getRole());
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getId());

        log.info("JWT Refresh Token 생성: userId={}", user.getId());

        // 토큰 검증
        if (accessToken == null || accessToken.trim().isEmpty()) {
            log.error("액세스 토큰 생성 실패: userId={}", user.getId());
            throw new CustomException(ErrorCode.AUTH_011);
        }
        if (refreshToken == null || refreshToken.trim().isEmpty()) {
            log.error("리프레시 토큰 생성 실패: userId={}", user.getId());
            throw new CustomException(ErrorCode.AUTH_011);
        }

        // Refresh Token 저장 (Redis 또는 DB)
        saveRefreshTokenHybrid(user.getId(), refreshToken);

        log.info("로그인 성공: userId={}, role={}", user.getId(), user.getRole());

        try {
            List<String> roomIds = roomService.getUserRoomIds(user.getId());
            roomCacheService.cacheUserRooms(user.getId(), roomIds);
            log.info("사용자 {} 로그인 시 방 목록 캐싱 완료: {} 개 방", user.getId(), roomIds.size());
        } catch (Exception e) {
            log.error("사용자 {} 방 목록 캐싱 실패: {}", user.getId(), e.getMessage());
            // 캐싱 실패해도 로그인은 계속 진행
        }

        return new AuthResponse(
                accessToken,
                refreshToken,
                createUserBasicInfo(user)
        );
    }

    /**
     * 관리자용 회원가입 처리 (역할별)
     */
    @Transactional
    public AuthResponse signUp(SignUpRequest request) {
        log.info("회원가입 시도: email={}, role={}", request.getEmail(), request.getRole());

        // 입력값 기본 검증
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }
        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }
        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }
        if (request.getRole() == null || request.getRole().trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_002);
        }

        // 이메일 중복 체크
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new CustomException(ErrorCode.USER_007);
        }


        // 3. 역할별 사용자 생성
        User newUser;
        switch (request.getRole().toUpperCase()) {
            case "MENTOR":
                log.info("멘토 계정 생성 시작");
                newUser = createMentorUser(request);
                break;
            case "MENTEE":
                log.info("멘티 계정 생성 시작");
                newUser = createMenteeUser(request);
                break;
            case "ADMIN":
                log.info("관리자 계정 생성 시작");
                newUser = createAdminUser(request);
                break;
            default:
                log.error("지원하지 않는 역할: {}", request.getRole());
                throw new CustomException(ErrorCode.USER_002);
        }

        // 사용자 저장
        User savedUser = userRepository.save(newUser);

        // 저장 검증
        if (savedUser.getId() == null || savedUser.getId().trim().isEmpty()) {
            log.error("사용자 저장 후 ID가 없음: email={}", request.getEmail());
            throw new CustomException(ErrorCode.SERVER_001);
        }

        log.info("회원가입 성공: userId={}, role={}", savedUser.getId(), savedUser.getRole());

        return new AuthResponse(createUserBasicInfo(savedUser));
    }

    /**
     * 토큰 갱신 처리
     */
    @Transactional
    public TokenResponse refreshAccessToken(TokenRefreshRequest request) {
        // 입력값 검증
        if (request.getRefreshToken() == null || request.getRefreshToken().trim().isEmpty()) {
            throw new CustomException(ErrorCode.AUTH_010);
        }

        String refreshToken = request.getRefreshToken();
        String userId;

        userId = validateRefreshTokenRedis(refreshToken);

        // 사용자 정보 조회
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_001));

        // 새로운 토큰 생성
        String newAccessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getRole());
        String newRefreshToken = jwtTokenProvider.generateRefreshToken(user.getId());

        log.info("토큰 갱신 - JWT Refresh Token 생성 (Redis 저장): userId={}", userId);

        // 새 토큰 검증
        if (newAccessToken == null || newAccessToken.trim().isEmpty()) {
            log.error("새 액세스 토큰 생성 실패: userId={}", userId);
            throw new CustomException(ErrorCode.AUTH_012);
        }
        if (newRefreshToken == null || newRefreshToken.trim().isEmpty()) {
            log.error("새 리프레시 토큰 생성 실패: userId={}", userId);
            throw new CustomException(ErrorCode.AUTH_012);
        }

        // 새로운 Refresh Token 저장 (기존 토큰 교체)
        saveRefreshTokenHybrid(userId, newRefreshToken);

        log.info("토큰 갱신 성공: userId={}", userId);

        return new TokenResponse(newAccessToken, newRefreshToken);
    }

    /**
     * 로그아웃 처리
     */
    @Transactional
    public void signOut(String userId, String accessToken) {
        log.info("로그아웃 처리: userId={}", userId);

        // 입력값 검증
        if (userId == null || userId.trim().isEmpty()) {
            throw new CustomException(ErrorCode.USER_001);
        }

        if (accessToken == null || accessToken.trim().isEmpty()) {
            throw new CustomException(ErrorCode.AUTH_001);
        }

        // 사용자 존재 확인
        if (!userRepository.existsById(userId)) {
            throw new CustomException(ErrorCode.USER_001);
        }

        // Refresh Token 삭제 (하이브리드 방식)
        deleteRefreshTokenHybrid(userId);

        // Access Token 블랙리스트 추가 (Redis 방식)
        // 토큰의 남은 만료 시간 계산
        long remainingTimeMs = jwtTokenProvider.getTimeToExpirationInMs(accessToken);

        if (remainingTimeMs > 0) {
            Duration remainingTime = Duration.ofMillis(remainingTimeMs);
            redisTokenService.addToBlacklist(accessToken, remainingTime);
            log.info("Access Token 블랙리스트 추가: userId={}, TTL={}초", userId, remainingTime.getSeconds());
        } else {
            log.info("이미 만료된 Access Token - 블랙리스트 추가 스킵: userId={}", userId);
        }
        
        log.info("로그아웃 완료: userId={}", userId);
    }

    /**
     * 멘토 생성
     */
    private User createMentorUser(SignUpRequest request) {
        String encodedPassword = passwordEncoder.encode(request.getPassword());
        return User.createMentor(
                request.getEmail(),
                encodedPassword,
                request.getName(),
                parseBirthDate(request.getBirth()),
                request.getSex(),
                request.getPhoneNumber(),
                request.getSchool(),
                request.getGrade()
        );
    }

    /**
     * 멘티 생성 (학부모, 교사 정보 포함)
     */
    private User createMenteeUser(SignUpRequest request) {
        String encodedPassword = passwordEncoder.encode(request.getPassword());
        // 학부모 정보 생성
        String parentId = null;
        if (request.getParent() != null) {
            Parent parent = Parent.builder()
                    .name(request.getParent().getName())
                    .phoneNumber(request.getParent().getPhoneNumber())
                    .relation(request.getParent().getRelation())
                    .build();
            Parent savedParent = parentRepository.save(parent);
            parentId = savedParent.getId();
        }

        // 교사 정보 생성
        String teacherId = null;
        if (request.getTeacher() != null) {
            Teacher teacher = Teacher.builder()
                    .name(request.getTeacher().getName())
                    .phoneNumber(request.getTeacher().getPhoneNumber())
                    .build();
            Teacher savedTeacher = teacherRepository.save(teacher);
            teacherId = savedTeacher.getId();
        }

        // 멘티 생성
        return User.createMentee(
                request.getEmail(),
                encodedPassword,
                request.getName(),
                parseBirthDate(request.getBirth()),
                request.getSex(),
                request.getPhoneNumber(),
                request.getSchool(),
                request.getGrade(),
                parentId,
                teacherId
        );
    }

    /**
     * 관리자 생성
     */
    private User createAdminUser(SignUpRequest request) {
        String encodedPassword = passwordEncoder.encode(request.getPassword());
        return User.createAdmin(
                request.getEmail(),
                encodedPassword,
                request.getName(),
                request.getPhoneNumber()
        );
    }

    private void saveRefreshTokenHybrid(String userId, String refreshToken) {
        // Redis 방식: Reference Token 저장
        Duration expiration = Duration.ofDays(7);
        redisTokenService.saveRefreshToken(userId, refreshToken, expiration);
        log.debug("Redis에 Refresh Token 저장: userId={}", userId);
    }

    /**
     * Refresh Token 삭제
     */
    private void deleteRefreshTokenHybrid(String userId) {
        boolean deletedFromRedis = false;
        boolean deletedFromDB = false;

        deletedFromRedis = redisTokenService.deleteRefreshToken(userId);

        log.info("Refresh Token 삭제 완료: userId={}",
                 userId);
    }

    /**
     * Redis 방식 Refresh Token 검증
     * Reference Token 방식의 한계로 인해 추가 매핑이 필요
     *
     * 해결 방안:
     * 1. 토큰 요청시 userId 함께 전달받기
     * 2. 토큰-사용자 매핑 테이블 사용
     * 3. JWT 기반 Refresh Token 유지 (현재 선택)
     */
    private String validateRefreshTokenRedis(String refreshToken) {
        // 현재는 JWT 기반 Refresh Token을 Redis에 저장하는 방식 사용
        // 이렇게 하면 Redis의 성능 이점과 JWT의 정보 추출 이점을 모두 활용

        // JWT 토큰에서 userId 추출 시도
        String userId;
        if (jwtTokenProvider.validateRefreshToken(refreshToken)) {
            userId = jwtTokenProvider.getUserIdFromToken(refreshToken);
        } else {
            throw new CustomException(ErrorCode.AUTH_010);
        }

        if (userId == null || userId.trim().isEmpty()) {
            log.error("Refresh Token에서 userId 추출 실패");
            throw new CustomException(ErrorCode.AUTH_010);
        }

        // Redis에서 해당 사용자의 토큰 확인
        if (!redisTokenService.validateRefreshToken(userId, refreshToken)) {
            throw new CustomException(ErrorCode.AUTH_010);
        }

        return userId;
    }

    /**
     * 로그인 응답용 사용자 기본 정보 생성
     */
    private AuthResponse.UserBasicInfo createUserBasicInfo(User user) {
        return new AuthResponse.UserBasicInfo(
                user.getId(),
                user.getName(),
                user.getProfileImage(),
                user.getSchool(),
                user.getGrade(),
                user.getRole()
        );
    }

    /**
     * 생년월일 문자열을 LocalDate로 변환
     */
    private LocalDate parseBirthDate(String birthStr) {
        if (birthStr == null || birthStr.trim().isEmpty()) {
            return null;
        }
        try {
            return LocalDate.parse(birthStr);
        } catch (Exception e) {
            throw new CustomException(ErrorCode.USER_002);
        }
    }
}