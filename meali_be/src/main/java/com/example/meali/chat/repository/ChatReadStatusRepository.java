package com.example.meali.chat.repository;

import com.example.meali.chat.entity.ChatReadStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ChatReadStatusRepository extends JpaRepository<ChatReadStatus, String> {

    Optional<ChatReadStatus> findByRoomIdAndUserId(@Param("roomId") String roomId, @Param("userId") String userId);

    boolean existsByRoomIdAndUserId(String roomId, String mentorId);
}
