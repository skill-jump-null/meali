package com.example.meali.mentor.controller;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.mentor.dto.response.MenteeListResponse;
import com.example.meali.mentor.service.MentorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rooms/{roomId}")
@RequiredArgsConstructor
public class MentorController {

    private final MentorService mentorService;

    @GetMapping("/mentees")
    public ResponseEntity<ApiResponse<MenteeListResponse>> getMenteeList(
            @PathVariable String roomId,
            @RequestHeader("userId") String userId) { // TODO: JWT에서 추출하도록 변경 예정

        MenteeListResponse response = mentorService.getMenteeList(roomId, userId);

        return ResponseEntity.ok(ApiResponse.success("멘티 목록 조회 성공", response));
    }
}