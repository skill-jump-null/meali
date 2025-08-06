package com.example.meali.user.repository;

import com.example.meali.user.entity.Parent;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ParentRepository extends JpaRepository<Parent, String> {

    // === 검색 기능 ===
    /**
     * 이름으로 보호자 검색
     */
    @Query("SELECT p FROM Parent p WHERE p.name LIKE %:name%")
    Page<Parent> findByNameContaining(@Param("name") String name, Pageable pageable);

    // === 관리자용 보호자 목록 조회 (페이징) ===
    /**
     * 모든 보호자 목록 조회 (페이징)
     * API: GET /api/admin/guardians?page=1&size=10
     */
    Page<Parent> findAllByOrderByName(Pageable pageable);

    /**
     * 이름과 전화번호로 보호자 검색 (CSV 회원가입 시 중복 체크용)
     * @param phoneNumber 보호자 전화번호
     * @return 검색된 보호자 정보
     */
    @Query("SELECT p FROM Parent p WHERE p.phoneNumber = :phoneNumber")
    Optional<Parent> findByPhoneNumber(@Param("phoneNumber") String phoneNumber);

}
