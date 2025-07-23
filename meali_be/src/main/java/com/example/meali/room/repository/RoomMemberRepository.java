package com.example.meali.room.repository;


import com.example.meali.room.entity.RoomMember;
import com.example.meali.room.entity.RoomMemberId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoomMemberRepository extends JpaRepository<RoomMember, RoomMemberId> {
    Optional<RoomMember> findByRoomIdAndUserId(String roomId, String userId);
    List<RoomMember> findAllByRoomId(String roomId);

    boolean existsByRoomIdAndUserId(String s, String s1);

}

