package com.example.meali.chat.controller;

import com.example.meali.chat.dto.request.SendChatMessageRequest;
import com.example.meali.chat.dto.response.*;
import com.example.meali.chat.service.ChatService;
import com.example.meali.common.dto.PageRequestDto;
import com.example.meali.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@Tag(name = "채팅", description = "채팅 관련 API")
@RestController
@RequestMapping("/api/rooms/{roomId}/chats")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @Operation(summary = "채팅 목록 조회", description = "방의 채팅 메시지 목록을 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<ChatListResponse>> getChatList(
            @PathVariable String roomId,
            @RequestParam(required = false) String before,
            @RequestParam(required = false) String after,
            @RequestParam(required = false) Integer limit,
            Principal principal) {

        String userId = principal.getName();
        ChatListResponse response = chatService.getChatList(roomId, userId, before, after, limit);

        return ResponseEntity.ok(ApiResponse.success("채팅 목록 조회 성공", response));
    }

    @Operation(summary = "채팅 메시지 전송", description = "방에 새로운 채팅 메시지를 전송합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<ChatMessageResponse>> sendMessage(
            @PathVariable String roomId,
            @RequestBody SendChatMessageRequest request,
            Principal principal) {

        String userId = principal.getName();
        ChatMessageResponse response = chatService.sendMessage(roomId, userId, request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("채팅 전송 성공", response));
    }

    @Operation(summary = "채팅 검색", description = "키워드로 채팅 메시지를 검색합니다.")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<ChatSearchResponse>> searchChats(
            @PathVariable String roomId,
            @RequestParam String q,
            @RequestParam(required = false) String userId,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            Principal principal) {

        String currentUserId = principal.getName();
        PageRequestDto pageRequest = PageRequestDto.of(page, size);
        ChatSearchResponse response = chatService.searchChatsByKeyword(roomId, currentUserId, q, userId, pageRequest);

        return ResponseEntity.ok(ApiResponse.success("채팅 검색 성공", response));
    }

    @Operation(summary = "날짜별 채팅 조회", description = "특정 날짜의 채팅 메시지를 조회합니다.")
    @GetMapping("/date/{date}")
    public ResponseEntity<ApiResponse<ChatDateResponse>> searchChatsByDate(
            @PathVariable String roomId,
            @PathVariable String date,
            @RequestParam(required = false, defaultValue = "around") String direction,
            @RequestParam(required = false) Integer limit,
            Principal principal) {

        String userId = principal.getName();
        ChatDateResponse response = chatService.searchChatsByDate(roomId, userId, date, direction, limit);

        return ResponseEntity.ok(ApiResponse.success("채팅 검색 성공", response));
    }

    @Operation(summary = "채팅 읽음 상태 업데이트", description = "채팅 읽음 상태를 업데이트합니다.")
    @PutMapping("/read-status")
    public ResponseEntity<ApiResponse<ChatReadUpdateResponse>> updateChatReadStatus(
            @PathVariable String roomId,
            Principal principal) {

        String userId = principal.getName();
        ChatReadUpdateResponse response = chatService.updateLastReadTime(roomId, userId);

        return ResponseEntity.ok(ApiResponse.success("채팅 읽음 상태 업데이트 성공", response));
    }
}