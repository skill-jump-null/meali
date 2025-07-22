package com.example.meali.chat.controller;

import com.example.meali.chat.dto.request.SendChatMessageRequest;
import com.example.meali.chat.dto.response.SendChatMessageResponse;
import com.example.meali.chat.service.ChatService;
import com.example.meali.common.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rooms/{roomId}/chats")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @PostMapping
    public ResponseEntity<ApiResponse<SendChatMessageResponse>> sendMessage(
            @PathVariable String roomId,
            @RequestBody SendChatMessageRequest request,
            @RequestHeader("userId") String userId) { // TODO: JWT에서 추출하도록 변경 예정

        SendChatMessageResponse response = chatService.sendMessage(roomId, userId, request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("채팅 전송 성공", response));
    }
}
