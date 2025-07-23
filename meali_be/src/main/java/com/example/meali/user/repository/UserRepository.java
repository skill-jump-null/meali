package com.example.meali.user.repository;

import com.example.meali.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, String> {

    /**
     * 이메일로 사용자 조회 (로그인용)
     * @param email 사용자 이메일
     * @return 사용자 정보
     */
    Optional<User> findByEmail(String email);

    /**
     * 마이페이지, 프로필 조회
     * @param id 사용자 id
     * @return 사용자 정보
     */
    Optional<User> findById(String id);

   /**
     * 이메일 중복 체크
     * @param email 확인할 이메일
     * @return 중복 여부
     */
    boolean existsByEmail(String email);

    /**
     * 이메일과 이름으로 사용자 검색 (관리자 기능용)
     * @param keyword 검색 키워드
     * @return 검색된 사용자 목록
     */
    @Query("SELECT u FROM User u WHERE u.name LIKE %:keyword% OR u.email LIKE %:keyword%")
    List<User> findByNameOrEmailContaining(@Param("keyword") String keyword);

    // === 멘토링 관련 ===
    /**
     * Role에 따른 목록 조회 (방 생성 시 사용)
     */
    List<User> findByRoleOrderByName(String role);

    /**
     * 멘티 목록 조회 (방 생성 시 사용)
     */
    @Query("SELECT u FROM User u WHERE u.role = 'MENTEE' ORDER BY u.name")
    List<User> findMentees();

    /**
     * 멘토 목록 조회 (방 생성 시 사용)
     */
    @Query("SELECT u FROM User u WHERE u.role = 'MENTOR' ORDER BY u.name")
    List<User> findMentors();

    /**
     * 역할,이름 기준 검색
     */
    @Query("SELECT u FROM User u WHERE u.role = :role AND u.name LIKE %:name%")
    List<User> findByRoleAndNameContaining(@Param("role") String role, @Param("name") String name);




}
