package com.example.meali.user.repository;

import com.example.meali.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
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

    // ----- 관리자 기능 추가 -----

    /**
     * 이름 또는 이메일로 사용자 검색 (페이징) - 관리자용
     * 기존 findByNameOrEmailContaining을 페이징으로 확장
     * API 명세서: GET /api/admin/users/search
     */
    @Query("SELECT u FROM User u WHERE u.name LIKE %:keyword% OR u.email LIKE %:keyword% ORDER BY u.name ASC")
    Page<User> searchByNameOrEmail(@Param("keyword") String keyword, Pageable pageable);

    /**
     * 이름으로만 사용자 검색 (페이징)
     */
    @Query("SELECT u FROM User u WHERE u.name LIKE %:name% ORDER BY u.name ASC")
    Page<User> searchByName(@Param("name") String name, Pageable pageable);

    /**
     * 이메일로만 사용자 검색 (페이징)
     */
    @Query("SELECT u FROM User u WHERE u.email LIKE %:email% ORDER BY u.name ASC")
    Page<User> searchByEmail(@Param("email") String email, Pageable pageable);

    /**
     * 역할별 사용자 검색 (페이징)
     */
    @Query("SELECT u FROM User u WHERE u.role = :role ORDER BY u.name ASC")
    Page<User> searchByRole(@Param("role") String role, Pageable pageable);

    /**
     * 역할 + 키워드로 사용자 검색 (페이징)
     */
    @Query("SELECT u FROM User u WHERE u.role = :role AND (u.name LIKE %:keyword% OR u.email LIKE %:keyword%) ORDER BY u.name ASC")
    Page<User> searchByRoleAndKeyword(@Param("role") String role, @Param("keyword") String keyword, Pageable pageable);

    /**
     * 사용자 ID 목록으로 사용자 조회 (방 멤버 추가 시 사용)
     */
    @Query("SELECT u FROM User u WHERE u.id IN :userIds ORDER BY u.name ASC")
    List<User> findByIdIn(@Param("userIds") List<String> userIds);

    /**
     * 방에 속하지 않은 사용자 검색 (방 멤버 추가 시 사용)
     */
    @Query("SELECT u FROM User u WHERE (u.name LIKE %:keyword% OR u.email LIKE %:keyword%) " +
            "AND u.id NOT IN (SELECT rm.user.id FROM RoomMember rm WHERE rm.room.id = :roomId) " +
            "ORDER BY u.name ASC")
    List<User> searchUsersNotInRoom(@Param("keyword") String keyword, @Param("roomId") String roomId);

    /**
     * 특정 역할이면서 방에 속하지 않은 사용자 검색
     */
    @Query("SELECT u FROM User u WHERE u.role = :role " +
            "AND u.id NOT IN (SELECT rm.user.id FROM RoomMember rm WHERE rm.room.id = :roomId) " +
            "ORDER BY u.name ASC")
    List<User> searchUsersByRoleNotInRoom(@Param("role") String role, @Param("roomId") String roomId);

    // ==============================
    // Soft Delete 복구 기능
    // ==============================
    
    /**
     * 삭제된 사용자를 포함한 ID로 조회 (복구용)
     * @Where 어노테이션을 무시하고 직접 쿼리 작성
     */
    @Query("SELECT u FROM User u WHERE u.id = :id")
    Optional<User> findWithDeleted(@Param("id") String id);
    
    /**
     * 삭제된 사용자를 포함한 이메일로 조회 (복구용)
     */
    @Query("SELECT u FROM User u WHERE u.email = :email")
    Optional<User> findByEmailWithDeleted(@Param("email") String email);
    
    /**
     * 삭제된 사용자만 조회 (휴지통 기능용)
     * 네이티브 쿼리로 @SQLRestriction 우회
     */
    @Query(value = "SELECT * FROM user WHERE deleted = 1 ORDER BY name ASC", nativeQuery = true)
    List<User> findDeletedUsers();
    
    /**
     * 삭제된 사용자만 페이징 조회 (휴지통 기능용)
     * 네이티브 쿼리로 @SQLRestriction 우회
     */
    @Query(value = "SELECT * FROM user WHERE deleted = 1 ORDER BY name ASC", 
           countQuery = "SELECT count(*) FROM user WHERE deleted = 1",
           nativeQuery = true)
    Page<User> findDeletedUsers(Pageable pageable);

}
