package com.example.meali.room.repository;

import com.example.meali.room.entity.Room;
import com.example.meali.user.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;


public interface RoomRepository extends JpaRepository<Room, String> {

    List<Room> findAllByMembersUserId(String userId);
    Optional<Room> findByIdAndMembersUserId(String roomId, String userId);
    Room findByTitle(String keyword);

    // ----- 관리자 기능 추가 -----
    // 모든 방 목록 조회 (페이징) - 관리자용 | [GET] /api/admin/rooms
    Page<Room> findAllByOrderedByCreatedAtDesc(Pageable pageable);

    // 활성 방 목록 조회 (만료X)
    @Query("SELECT r FROM Room r WHERE r.expiredAt IS NULL OR r.expiredAt > :now ORDER BY r.createdAt DESC")
    Page<Room> findActiveRooms(@Param("now") LocalDateTime now, Pageable pageable);

    // 만료된 방 목록 조회
    @Query("SELECT r FROM Room r WHERE r.expiredAt IS NOT NULL AND r.expiredAt <= :now ORDER BY r.createdAt DESC")
    Page<Room> findExpiredRooms(@Param("now") LocalDateTime now, Pageable pageable);

    // 특정 방의 모든 멤버 조회 | Room -> RoomMember -> User 관계 활용
    @Query("SELECT rm.user FROM RoomMember rm WHERE rm.room.id = :roomId ORDER BY rm.user.role DESC, rm.user.name ASC")
    List<User> findRoomMembers(@Param("roomId") String roomId);

    // 특정 방의 멘토 조회
    @Query("SELECT rm.user FROM RoomMember rm WHERE rm.room.id = :roomId AND rm.user.role = 'MENTOR'")
    Optional<User> findRoomMember(@Param("roomId") String roomId);

    // 특정 방의 멘티 조회
    @Query("SELECT rm.user FROM RoomMember rm WHERE rm.room.id = :roomId AND rm.user.role = 'MENTEE' ORDER BY rm.user.name ASC")
    List<User> findRoomMentees(@Param("roomId") String roomId);

    // 방 제목으로 검색 (페이징)
    @Query("SELECT r FROM Room r WHERE r.title LIKE %:title% ORDER BY r.createdAt DESC")
    Page<Room> findByTitleContaining(@Param("title") String title, Pageable pageable);

}
