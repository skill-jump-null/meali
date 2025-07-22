package com.example.meali.notice.controller;



import com.example.meali.common.response.ApiResponse;
import com.example.meali.notice.dto.response.NoticeResponseDto;
import com.example.meali.notice.service.NoticeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rooms/{roomId}/notices")
@RequiredArgsConstructor
public class NoticeController {
    private final NoticeService noticeService;

    /**
     * 공지사항 목록 조회
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<NoticeResponseDto>>> getNotices(
            @PathVariable String roomId
    ) {
        List<NoticeResponseDto> notices = noticeService.getNotices(roomId);
        return ResponseEntity.ok(ApiResponse.success("공지사항 목록 조회 성공", notices));
    }

    /**
     * 공지사항 상세 조회
     */
    @GetMapping("/{noticeId}")
    public ResponseEntity<ApiResponse<NoticeResponseDto>> getNotice(
            @PathVariable String roomId,
            @PathVariable String noticeId
    ) {
        NoticeResponseDto notice = noticeService.getNotice(roomId, noticeId);
        return ResponseEntity.ok(ApiResponse.success("공지사항 상세 조회 성공", notice));
    }

}