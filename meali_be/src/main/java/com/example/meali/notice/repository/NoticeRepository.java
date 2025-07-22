package com.example.meali.notice.repository;


import com.example.meali.notice.entity.Notice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, String> {

    Optional<List<Notice>> findByRoomIdOrderByCreatedAtDesc(String roomId);


    Optional<Notice> findByIdAndRoomId(String noticeId, String roomId);
}
