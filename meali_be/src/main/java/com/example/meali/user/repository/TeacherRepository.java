package com.example.meali.user.repository;

import com.example.meali.user.entity.Teacher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface TeacherRepository extends JpaRepository<Teacher, String> {

    // === 검색 기능 ===
    /**
     * 이름으로 교사 검색
     */
    @Query("SELECT t FROM Teacher t WHERE t.name LIKE %:name%")
    Page<Teacher> findByNameContaining(@Param("name") String name, Pageable pageable);

    // === 관리자용 교사 목록 조회 (페이징) ===
    /**
     * 모든 교사 목록 조회 (페이징)
     */
    Page<Teacher> findAllByOrderByName(Pageable pageable);

    @Query("SELECT t FROM Teacher t WHERE t.phoneNumber = :phoneNumber")
    Optional<Teacher> findByPhoneNumber(@Param("phoneNumber")  String phoneNumber);
}
