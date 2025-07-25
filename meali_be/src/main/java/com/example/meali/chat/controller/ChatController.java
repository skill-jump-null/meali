package com.example.meali.chat.controller;

import com.example.meali.chat.dto.request.SendChatMessageRequest;
import com.example.meali.chat.dto.response.*;
import com.example.meali.chat.service.ChatService;
import com.example.meali.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/rooms/{roomId}/chats")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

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

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<ChatSearchResponse>> searchChats(
            @PathVariable String roomId,
            @RequestParam String q,
            @RequestParam(required = false) String userId,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            Principal principal) {

        String currentUserId = principal.getName();
        ChatSearchResponse response = chatService.searchChatsByKeyword(roomId, currentUserId, q, userId, page, size);

        return ResponseEntity.ok(ApiResponse.success("채팅 검색 성공", response));
    }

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

    @PutMapping("/read-status")
    public ResponseEntity<ApiResponse<ChatReadUpdateResponse>> updateChatReadStatus(
            @PathVariable String roomId,
            Principal principal) {

        String userId = principal.getName();
        ChatReadUpdateResponse response = chatService.updateLastReadTime(roomId, userId);

        return ResponseEntity.ok(ApiResponse.success("채팅 읽음 상태 업데이트 성공", response));
    }
}
