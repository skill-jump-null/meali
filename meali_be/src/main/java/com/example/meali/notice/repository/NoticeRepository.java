package com.example.meali.notice.repository;

import com.example.meali.notice.entity.Notice;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, String> {

    @Query("SELECT n FROM Notice n WHERE n.room.id = :roomId")
    Page<Notice> findByRoomId(@Param("roomId") String roomId, Pageable pageable);

    Optional<List<Notice>> findByRoomIdOrderByCreatedAtDesc(String roomId);

    Optional<Notice> findByIdAndRoomId(String noticeId, String roomId);
}