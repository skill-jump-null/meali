package com.example.meali.mentor.controller;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.mentor.dto.response.MenteeListResponse;
import com.example.meali.mentor.service.MentorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/rooms/{roomId}")
@RequiredArgsConstructor
public class MentorController {

    private final MentorService mentorService;

    @GetMapping("/mentees")
    public ResponseEntity<ApiResponse<MenteeListResponse>> getMenteeList(
            @PathVariable String roomId,
            Principal principal) {

        String userId = principal.getName();
        MenteeListResponse response = mentorService.getMenteeList(roomId, userId);

        return ResponseEntity.ok(ApiResponse.success("멘티 목록 조회 성공", response));
    }
}