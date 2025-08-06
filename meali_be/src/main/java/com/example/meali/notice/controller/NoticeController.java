package com.example.meali.notice.controller;

import com.example.meali.common.dto.PageRequestDto;
import com.example.meali.common.dto.PageResponse;
import com.example.meali.common.response.ApiResponse;
import com.example.meali.notice.dto.request.NoticeRequestDto;
import com.example.meali.notice.dto.response.NoticeInfo;
import com.example.meali.notice.service.NoticeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@Tag(name = "공지사항", description = "공지사항 관련 API")
@SecurityRequirement(name = "Bearer Authentication")
@RestController
@RequestMapping("/api/rooms/{roomId}/notices")
@RequiredArgsConstructor
public class NoticeController {
    private final NoticeService noticeService;

    @Operation(summary = "공지사항 목록 조회", description = "방의 공지사항 목록을 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<NoticeInfo>>> getNotices(
            @Parameter(description = "방 ID") @PathVariable String roomId,
            @Parameter(description = "페이지 번호") @RequestParam(required = false) Integer page,
            @Parameter(description = "페이지 크기") @RequestParam(required = false) Integer size,
            Principal principal) {

        String currentUserId = principal.getName();
        PageRequestDto pageRequest = PageRequestDto.of(page, size);
        PageResponse<NoticeInfo> notices = noticeService.getNoticesByPage(currentUserId, roomId, pageRequest);

        return ResponseEntity.ok(ApiResponse.success("공지사항 목록 조회 성공", notices));
    }

    @Operation(summary = "공지사항 상세 조회", description = "특정 공지사항의 상세 내용을 조회합니다.")
    @GetMapping("/{noticeId}")
    public ResponseEntity<ApiResponse<NoticeInfo>> getNotice(
            @Parameter(description = "방 ID") @PathVariable String roomId,
            @Parameter(description = "공지사항 ID") @PathVariable String noticeId,
            Principal principal) {

        String currentUserId = principal.getName();
        NoticeInfo notice = noticeService.getNotice(currentUserId, roomId, noticeId);
        return ResponseEntity.ok(ApiResponse.success("공지사항 상세 조회 성공", notice));
    }

    @Operation(summary = "공지사항 작성", description = "새로운 공지사항을 작성합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<NoticeInfo>> createNotice(
            @Parameter(description = "방 ID") @PathVariable String roomId,
            @RequestBody NoticeRequestDto requestDto,
            Principal principal) {

        String currentUserId = principal.getName();
        NoticeInfo response = noticeService.createNotice(currentUserId, roomId, requestDto);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("공지사항 작성 성공", response));
    }

    @Operation(summary = "공지사항 수정", description = "기존 공지사항을 수정합니다.")
    @PutMapping("/{noticeId}")
    public ResponseEntity<ApiResponse<NoticeInfo>> updateNotice(
            @Parameter(description = "방 ID") @PathVariable String roomId,
            @Parameter(description = "공지사항 ID") @PathVariable String noticeId,
            @RequestBody NoticeRequestDto requestDto,
            Principal principal) {

        String currentUserId = principal.getName();
        NoticeInfo updated = noticeService.updateNotice(currentUserId, roomId, noticeId, requestDto);
        return ResponseEntity.status(HttpStatus.OK)
                .body(ApiResponse.success("공지사항이 성공적으로 수정되었습니다.", updated));
    }

    @Operation(summary = "공지사항 삭제", description = "공지사항을 삭제합니다.")
    @DeleteMapping("/{noticeId}")
    public ResponseEntity<ApiResponse<Void>> deleteNotice(
            @Parameter(description = "방 ID") @PathVariable String roomId,
            @Parameter(description = "공지사항 ID") @PathVariable String noticeId,
            Principal principal) {

        String currentUserId = principal.getName();
        noticeService.deleteNotice(currentUserId, roomId, noticeId);
        return ResponseEntity.ok(ApiResponse.success("공지사항이 성공적으로 삭제되었습니다.", null));
    }
}