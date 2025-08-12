package com.example.meali.chat.repository;

import com.example.meali.chat.entity.ChattingMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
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

    // 키워드 검색 (사용자 필터링 옵션)
    @Query("SELECT cm FROM ChattingMessage cm WHERE cm.roomId = :roomId AND cm.content LIKE %:keyword% " +
            "AND (:userId IS NULL OR cm.userId = :userId) ORDER BY cm.createdAt DESC")
    Page<ChattingMessage> searchByKeyword(
            @Param("roomId") String roomId,
            @Param("keyword") String keyword,
            @Param("userId") String userId,
            Pageable pageable);

    // 키워드 검색 총 개수 (사용자 필터링 옵션)
    @Query("SELECT COUNT(cm) FROM ChattingMessage cm WHERE cm.roomId = :roomId AND cm.content LIKE %:keyword% " +
            "AND (:userId IS NULL OR cm.userId = :userId)")
    long countByKeyword(
            @Param("roomId") String roomId,
            @Param("keyword") String keyword,
            @Param("userId") String userId);

    // 특정 날짜 메시지 조회 (around - 해당 날짜 중심으로)
    @Query("SELECT cm FROM ChattingMessage cm WHERE cm.roomId = :roomId " +
            "AND cm.createdAt BETWEEN :startDateTime AND :endDateTime " +
            "ORDER BY cm.createdAt ASC")
    List<ChattingMessage> findByRoomIdAndDateBetween(
            @Param("roomId") String roomId,
            @Param("startDateTime") LocalDateTime startDateTime,
            @Param("endDateTime") LocalDateTime endDateTime,
            Pageable pageable);

    // 특정 날짜 이전 메시지 조회 (before)
    @Query("SELECT cm FROM ChattingMessage cm WHERE cm.roomId = :roomId " +
            "AND cm.createdAt < :startDateTime " +
            "ORDER BY cm.createdAt DESC")
    List<ChattingMessage> findByRoomIdAndCreatedAtBefore(
            @Param("roomId") String roomId,
            @Param("startDateTime") LocalDateTime startDateTime,
            Pageable pageable);

    // 특정 날짜 이후 메시지 조회 (after)
    @Query("SELECT cm FROM ChattingMessage cm WHERE cm.roomId = :roomId " +
            "AND cm.createdAt > :endDateTime " +
            "ORDER BY cm.createdAt ASC")
    List<ChattingMessage> findByRoomIdAndCreatedAtAfter(
            @Param("roomId") String roomId,
            @Param("endDateTime") LocalDateTime endDateTime,
            Pageable pageable);

    // 특정 날짜 메시지 개수
    @Query("SELECT COUNT(cm) FROM ChattingMessage cm WHERE cm.roomId = :roomId " +
            "AND cm.createdAt BETWEEN :startDateTime AND :endDateTime")
    int countByRoomIdAndDateBetween(
            @Param("roomId") String roomId,
            @Param("startDateTime") LocalDateTime startDateTime,
            @Param("endDateTime") LocalDateTime endDateTime);

    // 이전 날짜에 메시지 존재 여부
    @Query("SELECT COUNT(cm) > 0 FROM ChattingMessage cm WHERE cm.roomId = :roomId " +
            "AND cm.createdAt < :startDateTime")
    boolean existsByRoomIdAndCreatedAtBefore(
            @Param("roomId") String roomId,
            @Param("startDateTime") LocalDateTime startDateTime);

    // 이후 날짜에 메시지 존재 여부
    @Query("SELECT COUNT(cm) > 0 FROM ChattingMessage cm WHERE cm.roomId = :roomId " +
            "AND cm.createdAt > :endDateTime")
    boolean existsByRoomIdAndCreatedAtAfter(
            @Param("roomId") String roomId,
            @Param("endDateTime") LocalDateTime endDateTime);

    boolean existsByRoomId(String roomId);
    
    // ==============================
    // Soft Delete 관련 메서드
    // ==============================
    
    /** Room 삭제 시 해당 roomId의 모든 채팅 메시지를 bulk soft delete (CASCADE 대신 수동으로 처리) */
    @Modifying
    @Query("UPDATE ChattingMessage cm SET cm.deleted = true WHERE cm.roomId = :roomId AND cm.deleted = false")
    int softDeleteByRoomId(@Param("roomId") String roomId);
    
    /** 삭제된 메시지들을 포함해서 특정 room의 모든 메시지 조회 (복구용) */
    @Query(value = "SELECT * FROM chatting_message WHERE room_id = :roomId ORDER BY created_at DESC", nativeQuery = true)
    List<ChattingMessage> findAllByRoomIdIncludingDeleted(@Param("roomId") String roomId);
}
