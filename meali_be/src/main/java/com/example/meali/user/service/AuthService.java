package com.example.meali.user.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.common.security.JwtTokenProvider;
import com.example.meali.common.security.TokenGenerator;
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
    private final RefreshTokenRepository refreshTokenRepository; // 점진적 마이그레이션을 위해 유지
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    
    // Redis 기반 토큰 관리 (새로운 방식)
    private final RedisTokenService redisTokenService;
    private final TokenGenerator tokenGenerator;
    
    // Redis 사용 여부 설정
    @Value("${jwt.redis.enabled:true}")
    private boolean redisEnabled;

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

        // Access Token 생성 (JWT 방식 유지)
        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getRole());
        
        // Refresh Token 생성 (JWT 방식 유지, 저장소만 변경)
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getId());
        
        if (redisEnabled) {
            log.info("JWT Refresh Token 생성 (Redis 저장): userId={}", user.getId());
        } else {
            log.info("JWT Refresh Token 생성 (DB 저장): userId={}", user.getId());
        }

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

        // Access Token 생성 (JWT 방식 유지)
        String accessToken = jwtTokenProvider.generateAccessToken(savedUser.getId(), savedUser.getRole());
        
        // Refresh Token 생성 (JWT 방식 유지, 저장소만 변경)
        String refreshToken = jwtTokenProvider.generateRefreshToken(savedUser.getId());
        
        if (redisEnabled) {
            log.info("회원가입 - JWT Refresh Token 생성 (Redis 저장): userId={}", savedUser.getId());
        } else {
            log.info("회원가입 - JWT Refresh Token 생성 (DB 저장): userId={}", savedUser.getId());
        }

        // 토큰 검증
        if (accessToken == null || accessToken.trim().isEmpty()) {
            log.error("액세스 토큰 생성 실패: userId={}", savedUser.getId());
            throw new CustomException(ErrorCode.AUTH_011);
        }
        if (refreshToken == null || refreshToken.trim().isEmpty()) {
            log.error("리프레시 토큰 생성 실패: userId={}", savedUser.getId());
            throw new CustomException(ErrorCode.AUTH_011);
        }
        
        // Refresh Token 저장 (Redis 또는 DB)
        saveRefreshTokenHybrid(savedUser.getId(), refreshToken);

        log.info("회원가입 성공: userId={}, role={}", savedUser.getId(), savedUser.getRole());

        return new AuthResponse(
                accessToken,
                refreshToken,
                createUserBasicInfo(savedUser)
        );
    }

    /**
     * 토큰 갱신 처리 (하이브리드 방식)
     */
    @Transactional
    public TokenResponse refreshAccessToken(TokenRefreshRequest request) {
        // 입력값 검증
        if (request.getRefreshToken() == null || request.getRefreshToken().trim().isEmpty()) {
            throw new CustomException(ErrorCode.AUTH_010);
        }

        String refreshToken = request.getRefreshToken();
        String userId;

        if (redisEnabled) {
            // Redis 방식: Reference Token 검증
            userId = validateRefreshTokenRedis(refreshToken);
        } else {
            // 기존 방식: JWT Token 검증
            userId = validateRefreshTokenDB(refreshToken);
        }

        // 사용자 정보 조회
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_001));

        // 새로운 Access Token 생성 (JWT 방식 유지)
        String newAccessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getRole());
        
        // 새로운 Refresh Token 생성 (JWT 방식 유지, 저장소만 변경)
        String newRefreshToken = jwtTokenProvider.generateRefreshToken(user.getId());
        
        if (redisEnabled) {
            log.info("토큰 갱신 - JWT Refresh Token 생성 (Redis 저장): userId={}", userId);
        } else {
            log.info("토큰 갱신 - JWT Refresh Token 생성 (DB 저장): userId={}", userId);
        }

        // 토큰 검증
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
     * 로그아웃 처리 (하이브리드 방식 + Access Token 블랙리스트)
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
        if (redisEnabled) {
            // 토큰의 남은 만료 시간 계산
            long remainingTimeMs = jwtTokenProvider.getTimeToExpirationInMs(accessToken);
            
            if (remainingTimeMs > 0) {
                Duration remainingTime = Duration.ofMillis(remainingTimeMs);
                redisTokenService.addToBlacklist(accessToken, remainingTime);
                log.info("Access Token 블랙리스트 추가: userId={}, TTL={}초", userId, remainingTime.getSeconds());
            } else {
                log.info("이미 만료된 Access Token - 블랙리스트 추가 스킵: userId={}", userId);
            }
        } else {
            log.info("Redis 비활성화 - Access Token 블랙리스트 스킵: userId={}", userId);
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

    // ================================
    // 하이브리드 토큰 관리 메소드들
    // ================================

    /**
     * Refresh Token 저장 (하이브리드 방식)
     * Redis 활성화시: Redis 저장, 비활성화시: DB 저장
     */
    private void saveRefreshTokenHybrid(String userId, String refreshToken) {
        if (redisEnabled) {
            // Redis 방식: Reference Token 저장
            Duration expiration = Duration.ofDays(7);
            redisTokenService.saveRefreshToken(userId, refreshToken, expiration);
            log.debug("Redis에 Refresh Token 저장: userId={}", userId);
        } else {
            // 기존 DB 방식: JWT Token 저장
            saveRefreshTokenDB(userId, refreshToken);
            log.debug("DB에 Refresh Token 저장: userId={}", userId);
        }
    }

    /**
     * Refresh Token 삭제 (하이브리드 방식)
     */
    private void deleteRefreshTokenHybrid(String userId) {
        boolean deletedFromRedis = false;
        boolean deletedFromDB = false;
        
        if (redisEnabled) {
            // Redis에서 삭제
            deletedFromRedis = redisTokenService.deleteRefreshToken(userId);
        }
        
        // DB에서도 삭제 (마이그레이션 기간 호환성)
        // 먼저 존재하는지 확인 후 삭제
        deletedFromDB = refreshTokenRepository.existsByUserId(userId);
        if (deletedFromDB) {
            refreshTokenRepository.deleteByUserId(userId);
        }
        
        log.info("Refresh Token 삭제 완료: userId={}, Redis={}, DB={}", 
                 userId, deletedFromRedis, deletedFromDB);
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
     * DB 방식 Refresh Token 검증 (기존 방식)
     */
    private String validateRefreshTokenDB(String refreshToken) {
        // JWT Token 검증
        if (!jwtTokenProvider.validateRefreshToken(refreshToken)) {
            throw new CustomException(ErrorCode.AUTH_010);
        }

        // userId 추출
        String userId = jwtTokenProvider.getUserIdFromToken(refreshToken);
        if (userId == null || userId.trim().isEmpty()) {
            log.error("Refresh Token에서 userId 추출 실패");
            throw new CustomException(ErrorCode.AUTH_010);
        }

        // DB에서 토큰 확인
        RefreshToken storedToken = refreshTokenRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_010));

        if (!storedToken.getRefreshToken().equals(refreshToken)) {
            throw new CustomException(ErrorCode.AUTH_010);
        }

        // 토큰 만료 확인
        if (storedToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            log.error("만료된 리프레시 토큰: userId={}", userId);
            throw new CustomException(ErrorCode.AUTH_010);
        }

        return userId;
    }

    /**
     * DB에 Refresh Token 저장 (기존 방식)
     */
    private void saveRefreshTokenDB(String userId, String refreshToken) {
        RefreshToken token = refreshTokenRepository.findByUserId(userId)
                .map(existing -> {
                    existing.setRefreshToken(refreshToken);
                    existing.setExpiresAt(LocalDateTime.now().plusDays(7));
                    existing.setUpdatedAt(LocalDateTime.now());
                    return existing;
                })
                .orElseGet(() -> RefreshToken.builder()
                        .userId(userId)
                        .refreshToken(refreshToken)
                        .expiresAt(LocalDateTime.now().plusDays(7))
                        .build()
                );

        refreshTokenRepository.save(token);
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