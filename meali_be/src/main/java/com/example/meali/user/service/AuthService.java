package com.example.meali.user.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.common.security.JwtTokenProvider;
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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    /**
     * 로그인 처리
     */
    @Transactional
    public AuthResponse signIn(SignInRequest request) {
        log.info("로그인 시도: email={}", request.getEmail());

        // 사용자 조회 및 비밀번호 검증
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_005));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new CustomException(ErrorCode.AUTH_005);
        }

        // JWT 토큰 생성
        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getRole());
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getId());

        // 기존 Refresh Token 삭제 후 새로운 토큰 저장
        refreshTokenRepository.deleteByUserId(user.getId());
        saveRefreshToken(user.getId(), refreshToken);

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

        // JWT 토큰 생성
        String accessToken = jwtTokenProvider.generateAccessToken(savedUser.getId(), savedUser.getRole());
        String refreshToken = jwtTokenProvider.generateRefreshToken(savedUser.getId());
        saveRefreshToken(savedUser.getId(), refreshToken);

        log.info("회원가입 성공: userId={}, role={}", savedUser.getId(), savedUser.getRole());

        return new AuthResponse(
                accessToken,
                refreshToken,
                createUserBasicInfo(savedUser)
        );
    }

    /**
     * 토큰 갱신 처리
     */
    @Transactional
    public TokenResponse refreshAccessToken(TokenRefreshRequest request) {
        String refreshToken = request.getRefreshToken();

        // Refresh Token 검증
        if (!jwtTokenProvider.validateRefreshToken(refreshToken)) {
            throw new CustomException(ErrorCode.AUTH_010);
        }

        String userId = jwtTokenProvider.getUserIdFromToken(refreshToken);

        // DB에서 Refresh Token 확인
        RefreshToken storedToken = refreshTokenRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_010));

        if (!storedToken.getRefreshToken().equals(refreshToken)) {
            throw new CustomException(ErrorCode.AUTH_010);
        }

        // 사용자 정보 조회
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_001));

        // 새로운 토큰 생성
        String newAccessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getRole());
        String newRefreshToken = jwtTokenProvider.generateRefreshToken(user.getId());

        // Refresh Token 업데이트
        storedToken.updateToken(newRefreshToken, LocalDateTime.now().plusDays(7));
        refreshTokenRepository.save(storedToken);

        log.info("토큰 갱신 성공: userId={}", userId);

        return new TokenResponse(newAccessToken, newRefreshToken);
    }

    /**
     * 로그아웃 처리
     */
    @Transactional
    public void signOut(String userId) {
        log.info("로그아웃 처리: userId={}", userId);

        // Refresh Token 삭제
        refreshTokenRepository.deleteByUserId(userId);

        // access Token은 15분 뒤 만료 -> Redis 도입하면 Access Token 블랙리스트 추가 예정    
//        tokenBlacklistService.addToBlacklist(accessToken, userId);
        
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

    /**
     * Refresh Token 저장
     */
    private void saveRefreshToken(String userId, String refreshToken) {
        RefreshToken token = RefreshToken.builder()
                .userId(userId)
                .refreshToken(refreshToken)
                .expiresAt(LocalDateTime.now().plusDays(7))
                .build();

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