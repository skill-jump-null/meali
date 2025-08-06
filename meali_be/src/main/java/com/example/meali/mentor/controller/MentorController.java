package com.example.meali.mentor.controller;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.mentor.dto.response.MenteeListResponse;
import com.example.meali.mentor.service.MentorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@Tag(name = "멘토", description = "멘토 전용 API")
@SecurityRequirement(name = "Bearer Authentication")
@RestController
@RequestMapping("/api/rooms/{roomId}")
@RequiredArgsConstructor
public class MentorController {

    private final MentorService mentorService;

    @Operation(summary = "멘티 목록 조회", description = "멘토가 관리하는 멘티 목록을 조회합니다.")
    @GetMapping("/mentees")
    public ResponseEntity<ApiResponse<MenteeListResponse>> getMenteeList(
            @Parameter(description = "방 ID") @PathVariable String roomId,
            Principal principal) {

        String userId = principal.getName();
        MenteeListResponse response = mentorService.getMenteeList(roomId, userId);

        return ResponseEntity.ok(ApiResponse.success("멘티 목록 조회 성공", response));
    }
}