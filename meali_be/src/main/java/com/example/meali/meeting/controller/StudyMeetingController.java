package com.example.meali.meeting.controller;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.meeting.dto.*;
import com.example.meali.meeting.service.StudyMeetingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.room.service.RoomService;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

@RestController
@RequestMapping("/api/meetings/{meetingId}")
@RequiredArgsConstructor
@Slf4j
public class StudyMeetingController {
    
    private final StudyMeetingService studyMeetingService;
    
    /**
     * 미팅 입장 (roomId=meetingId)
     */
    @PostMapping("/enter")
    public ResponseEntity<ApiResponse<MeetingEnterResponse>> enterMeeting(
            @PathVariable("meetingId") String roomId,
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
    @PostMapping("/leave")
    public ResponseEntity<ApiResponse<Void>> leaveMeeting(
            @PathVariable("meetingId") String roomId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String userId = (String) authentication.getPrincipal();
        studyMeetingService.leaveMeeting(roomId, userId);
        return ResponseEntity.ok(ApiResponse.success("미팅에서 성공적으로 나갔습니다.", null));
    }

    /**
     * 미팅 상태 조회
     */
    @GetMapping("/status")
    public ResponseEntity<ApiResponse<MeetingStatusResponse>> getMeetingStatus(
            @PathVariable("meetingId") String roomId) {
        MeetingStatusResponse response = studyMeetingService.getMeetingStatus(roomId);
        return ResponseEntity.ok(ApiResponse.success("미팅 상태 조회 성공", response));
    }

}