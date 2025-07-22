package com.example.meali.notice.service;


import com.example.meali.common.exception.CustomException;
import com.example.meali.notice.dto.response.NoticeResponseDto;
import com.example.meali.notice.entity.Notice;
import com.example.meali.notice.repository.NoticeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

import static com.example.meali.common.exception.ErrorCode.NOTICE_002;
import static com.example.meali.common.exception.ErrorCode.ROOM_001;

@Service
@RequiredArgsConstructor
public class NoticeService {

    private final NoticeRepository repository;


    public List<NoticeResponseDto> getNotices(String id) {

        return repository.findByRoomIdOrderByCreatedAtDesc(id).orElseThrow(() -> new CustomException(ROOM_001))
                .stream()
                .map(notice -> NoticeResponseDto.builder()
                        .noticeId(notice.getId())
                        .roomId(notice.getRoom().getId())
                        .title(notice.getTitle())
                        .startDate(notice.getStartDate().toString())
                        .endDate(notice.getEndDate().toString())
                        .userId(notice.getUser().getId())
                        .build())
                .toList();

    }
    public NoticeResponseDto getNotice(String roomId,String noticeId) {
        Notice notice = repository.findByIdAndRoomId(noticeId, roomId).orElseThrow(() -> new CustomException(NOTICE_002));
        return NoticeResponseDto.builder()
                .noticeId(notice.getId())
                .roomId(notice.getRoom().getId())
                .title(notice.getTitle())
                .content(notice.getContent())
                .startDate(notice.getStartDate().toString())
                .endDate(notice.getEndDate().toString())
                .file(notice.getFile())
                .createdAt(notice.getCreatedAt().toString())
                .updatedAt(notice.getUpdatedAt().toString())
                .userId(notice.getUser().getId())
                .build();
    }
}
