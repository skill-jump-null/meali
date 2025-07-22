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
     * 전화번호 중복 체크
     * @param phoneNumber 확인할 전화번호
     * @return 중복 여부
     */
    boolean existsByPhoneNumber(String phoneNumber);

    /**
     * 이름으로 사용자 검색 (관리자 기능용)
     * @param name 검색할 이름 (부분 일치)
     * @return 검색된 사용자 목록
     */
    @Query("SELECT u FROM User u WHERE u.name LIKE %:name%")
    List<User> findAllByName(@Param("name") String name);

}
