package com.example.meali.room.repository;


import com.example.meali.room.entity.RoomMember;
import com.example.meali.room.entity.RoomMemberId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RoomMemberRepository extends JpaRepository<RoomMember, RoomMemberId> {
    Optional<RoomMember> findByRoomIdAndUserId(String roomId, String userId);
    List<RoomMember> findAllByRoomId(String roomId);
    List<RoomMember> findByUserId(String userId);  // 특정 사용자가 참여 중인 모든 방 목록 조회

    boolean existsByRoomIdAndUserId(String s, String s1);

    // ==============================
    // Soft Delete 관련 메서드
    // ==============================
    
    /** Room 삭제 시 해당 roomId의 모든 RoomMember를 bulk soft delete */
    @Modifying
    @Query("UPDATE RoomMember rm SET rm.deleted = true WHERE rm.id.roomId = :roomId AND rm.deleted = false")
    int softDeleteByRoomId(@Param("roomId") String roomId);
    
    /** 삭제된 RoomMember들을 포함해서 특정 room의 모든 멤버 조회 (복구용) */
    @Query(value = "SELECT * FROM room_member WHERE room_id = :roomId", nativeQuery = true)
    List<RoomMember> findAllByRoomIdIncludingDeleted(@Param("roomId") String roomId);

    @Query(value = "SELECT * FROM room_member WHERE room_id = :roomId AND user_id = :userId",
            nativeQuery = true)
    Optional<RoomMember> findByRoomIdAndUserIdIncludingDeleted(@Param("roomId") String roomId, @Param("userId") String userId);

}

