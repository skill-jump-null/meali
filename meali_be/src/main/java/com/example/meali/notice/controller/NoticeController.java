package com.example.meali.notice.controller;



import com.example.meali.common.response.ApiResponse;
import com.example.meali.notice.dto.request.NoticeRequestDto;
import com.example.meali.notice.dto.response.NoticeResponseDto;
import com.example.meali.notice.service.NoticeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "공지사항", description = "공지사항 관련 API")
@RestController
@RequestMapping("/api/rooms/{roomId}/notices")
@RequiredArgsConstructor
public class NoticeController {
    private final NoticeService noticeService;

    /**
     * 공지사항 목록 조회
     */
    @Operation(summary = "공지사항 목록 조회", description = "방의 공지사항 목록을 조회합니다.")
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
    @Operation(summary = "공지사항 상세 조회", description = "특정 공지사항의 상세 내용을 조회합니다.")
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
    @Operation(summary = "공지사항 작성", description = "새로운 공지사항을 작성합니다.")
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
    @Operation(summary = "공지사항 수정", description = "기존 공지사항을 수정합니다.")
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
    @Operation(summary = "공지사항 삭제", description = "공지사항을 삭제합니다.")
    @DeleteMapping("/{noticeId}")
    public ResponseEntity<ApiResponse<Void>> deleteNotice(
            @PathVariable String roomId,
            @PathVariable String noticeId
    ) {
        noticeService.deleteNotice(roomId, noticeId, "USER-001");
        return ResponseEntity.ok(ApiResponse.success("공지사항이 성공적으로 삭제되었습니다.", null));
    }

}