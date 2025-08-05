package com.example.meali.meeting.controller;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.meeting.dto.*;
import com.example.meali.meeting.service.StudyMeetingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

@Tag(name = "화상회의", description = "화상회의 관련 API")
@SecurityRequirement(name = "Bearer Authentication")
@RestController
@RequestMapping("/api/meetings/{meetingId}")
@RequiredArgsConstructor
@Slf4j
public class StudyMeetingController {
    
    private final StudyMeetingService studyMeetingService;
    
    /**
     * 미팅 입장 (roomId=meetingId)
     */
    @Operation(summary = "화상회의 입장", description = "화상회의에 입장합니다.")
    @PostMapping("/enter")
    public ResponseEntity<ApiResponse<MeetingEnterResponse>> enterMeeting(
            @Parameter(description = "미팅 ID") @PathVariable("meetingId") String roomId,
            @RequestBody MeetingEnterRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String userId = (String) authentication.getPrincipal();
        
        request.setUserId(userId);
        MeetingEnterResponse response = studyMeetingService.enterMeeting(roomId, request);
        return ResponseEntity.ok(ApiResponse.success("미팅에 성공적으로 입장했습니다.", response));
    }

    /**
     * 미팅 나가기
     */
    @Operation(summary = "화상회의 나가기", description = "화상회의에서 나갑니다.")
    @PostMapping("/leave")
    public ResponseEntity<ApiResponse<Void>> leaveMeeting(
            @Parameter(description = "미팅 ID") @PathVariable("meetingId") String roomId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String userId = (String) authentication.getPrincipal();
        studyMeetingService.leaveMeeting(roomId, userId);
        return ResponseEntity.ok(ApiResponse.success("미팅에서 성공적으로 나갔습니다.", null));
    }

    /**
     * 미팅 상태 조회
     */
    @Operation(summary = "화상회의 상태 조회", description = "화상회의의 현재 상태를 조회합니다.")
    @GetMapping("/status")
    public ResponseEntity<ApiResponse<MeetingStatusResponse>> getMeetingStatus(
            @Parameter(description = "미팅 ID") @PathVariable("meetingId") String roomId) {
        MeetingStatusResponse response = studyMeetingService.getMeetingStatus(roomId);
        return ResponseEntity.ok(ApiResponse.success("미팅 상태 조회 성공", response));
    }

}