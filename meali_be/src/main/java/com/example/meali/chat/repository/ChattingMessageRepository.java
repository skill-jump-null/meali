package com.example.meali.chat.repository;

import com.example.meali.chat.entity.ChattingMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChattingMessageRepository extends JpaRepository<ChattingMessage, String> {

    // 특정 방의 메시지 조회 (최신 순)
    Slice<ChattingMessage> findByRoomIdOrderByCreatedAtDesc(@Param("roomId") String roomId, Pageable pageable);

    // cursor 이전 메시지들 조회
    @Query("SELECT cm FROM ChattingMessage cm WHERE cm.roomId = :roomId AND cm.id < :cursor ORDER BY cm.createdAt DESC")
    Slice<ChattingMessage> findByRoomIdBeforeCursor(@Param("roomId") String roomId, @Param("cursor") String cursor, Pageable pageable);

    // cursor 이후 메시지들 조회
    @Query("SELECT cm FROM ChattingMessage cm WHERE cm.roomId = :roomId AND cm.id > :cursor ORDER BY cm.createdAt ASC")
    Slice<ChattingMessage> findByRoomIdAfterCursor(@Param("roomId") String roomId, @Param("cursor") String cursor, Pageable pageable);

    // 특정 메시지 존재 여부 확인
    boolean existsByIdAndRoomId(String messageId, String roomId);
}
