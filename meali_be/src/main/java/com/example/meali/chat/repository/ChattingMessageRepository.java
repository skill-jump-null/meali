package com.example.meali.chat.repository;

import com.example.meali.chat.entity.ChattingMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ChattingMessageRepository extends JpaRepository<ChattingMessage, String> {

    // 특정 방의 메시지 조회 (최신 순)
    List<ChattingMessage> findByRoomIdOrderByCreatedAtDesc(String roomId, Pageable pageable);

    // before 커서 기반 조회 (이전 메시지들)
    @Query("SELECT cm FROM ChattingMessage cm WHERE cm.roomId = :roomId AND cm.id < :cursor ORDER BY cm.createdAt DESC")
    List<ChattingMessage> findByRoomIdAndIdLessThanOrderByCreatedAtDesc(
            @Param("roomId") String roomId,
            @Param("cursor") String cursor,
            Pageable pageable);

    // after 커서 기반 조회 (이후 메시지들)
    @Query("SELECT cm FROM ChattingMessage cm WHERE cm.roomId = :roomId AND cm.id > :cursor ORDER BY cm.createdAt ASC")
    List<ChattingMessage> findByRoomIdAndIdGreaterThanOrderByCreatedAtAsc(
            @Param("roomId") String roomId,
            @Param("cursor") String cursor,
            Pageable pageable);

    // hasMore 확인용 - before 커서 기준으로 더 이전 메시지 존재 여부
    @Query("SELECT COUNT(cm) > 0 FROM ChattingMessage cm WHERE cm.roomId = :roomId AND cm.id < :cursor")
    boolean existsByRoomIdAndIdLessThan(@Param("roomId") String roomId, @Param("cursor") String cursor);

    // hasMore 확인용 - after 커서 기준으로 더 이후 메시지 존재 여부
    @Query("SELECT COUNT(cm) > 0 FROM ChattingMessage cm WHERE cm.roomId = :roomId AND cm.id > :cursor")
    boolean existsByRoomIdAndIdGreaterThan(@Param("roomId") String roomId, @Param("cursor") String cursor);
    // 특정 메시지 존재 여부 확인
    boolean existsByIdAndRoomId(String messageId, String roomId);


}
