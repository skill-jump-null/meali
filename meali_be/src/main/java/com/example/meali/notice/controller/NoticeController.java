package com.example.meali.notice.controller;



import com.example.meali.common.response.ApiResponse;
import com.example.meali.notice.dto.request.NoticeRequestDto;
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

    /**
     * 공지사항 작성
     */
    @PostMapping
    public ResponseEntity<ApiResponse<NoticeResponseDto>> createNotice(
            @PathVariable String roomId,
            @RequestBody NoticeRequestDto requestDto
    ) {
        NoticeResponseDto response = noticeService.createNotice(roomId, "USER-001", requestDto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("공지사항 작성 성공", response));
    }

    /**
     *  공지사항 수정
     */
    @PutMapping("/{noticeId}")
    public ResponseEntity<ApiResponse<NoticeResponseDto>> updateNotice(
            @PathVariable String roomId,
            @PathVariable String noticeId,
            @RequestBody NoticeRequestDto requestDto
    ) {
        NoticeResponseDto updated = noticeService.updateNotice(roomId, noticeId, "USER-001", requestDto);
        return ResponseEntity.status(HttpStatus.OK)
                .body(ApiResponse.success("공지사항이 성공적으로 수정되었습니다.", updated));
    }
    /**
     *  공지사항 삭제
     */
    @DeleteMapping("/{noticeId}")
    public ResponseEntity<ApiResponse<Void>> deleteNotice(
            @PathVariable String roomId,
            @PathVariable String noticeId
    ) {
        noticeService.deleteNotice(roomId, noticeId, "USER-001");
        return ResponseEntity.ok(ApiResponse.success("공지사항이 성공적으로 삭제되었습니다.", null));
    }

}