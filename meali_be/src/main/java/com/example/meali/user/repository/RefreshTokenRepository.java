package com.example.meali.user.repository;

import com.example.meali.user.entity.RefreshToken;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    /**
     * 사용자 ID로 리프레시 토큰 조회
     * @param userId 사용자 ID
     * @return 리프레시 토큰 정보
     */
    Optional<RefreshToken> findByUserId(String userId);

    /**
     * 리프레시 토큰 값으로 조회
     * @param refreshToken 리프레시 토큰 값
     * @return 리프레시 토큰 정보
     */
    Optional<RefreshToken> findByRefreshToken(String refreshToken);

    /**
     * 사용자 ID로 리프레시 토큰 존재 여부 확인
     * @param userId 사용자 ID
     * @return 존재 여부
     */
    boolean existsByUserId(String userId);

    /**
     * 사용자 ID로 리프레시 토큰 삭제
     * @param userId 사용자 ID
     */
    @Modifying
    @Transactional
    void deleteByUserId(String userId);

    /**
     * 만료된 리프레시 토큰 삭제
     * @param now 현재 시간
     * @return 삭제된 토큰 개수
     */
    @Modifying
    @Transactional
    @Query("DELETE FROM RefreshToken rt WHERE rt.expiresAt < :now")
    int deleteExpiredTokens(@Param("now") LocalDateTime now);

    /**
     * 사용자의 유효한 리프레시 토큰 조회
     * @param userId 사용자 ID
     * @param now 현재 시간
     * @return 유효한 리프레시 토큰
     */
    @Query("SELECT rt FROM RefreshToken rt WHERE rt.userId = :userId AND rt.expiresAt > :now")
    Optional<RefreshToken> findValidTokenByUserId(@Param("userId") String userId, @Param("now") LocalDateTime now);

    /**
     * 유효한 리프레시 토큰인지 확인
     * @param refreshToken 리프레시 토큰 값
     * @param now 현재 시간
     * @return 유효한 토큰 여부
     */
    @Query("SELECT CASE WHEN COUNT(rt) > 0 THEN true ELSE false END FROM RefreshToken rt WHERE rt.refreshToken = :refreshToken AND rt.expiresAt > :now")
    boolean isValidToken(@Param("refreshToken") String refreshToken, @Param("now") LocalDateTime now);

}
