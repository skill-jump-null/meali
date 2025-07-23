package com.example.meali.meeting.controller;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.meeting.dto.*;
import com.example.meali.meeting.service.StudyMeetingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/meetings/{meetingId}")
@RequiredArgsConstructor
@Slf4j
public class StudyMeetingController {
    
    private final StudyMeetingService studyMeetingService;
    
    /**
     * 미팅 입장
     */
    @PostMapping("/enter")
    public ResponseEntity<ApiResponse<MeetingEnterResponse>> enterMeeting(
            @PathVariable String meetingId,
            @RequestBody MeetingEnterRequest request) {
        
        MeetingEnterResponse response = studyMeetingService.enterMeeting(meetingId, request);
        return ResponseEntity.ok(ApiResponse.success("미팅에 성공적으로 입장했습니다.", response));
    }
    
    /**
     * 미팅 나가기
     */
    @PostMapping("/leave")
    public ResponseEntity<ApiResponse<Void>> leaveMeeting(
            @PathVariable String meetingId,
            @RequestParam String userId) {
        
        studyMeetingService.leaveMeeting(meetingId, userId);
        return ResponseEntity.ok(ApiResponse.success("미팅에서 성공적으로 나갔습니다.", null));
    }
    
    /**
     * 참여자 음성 제어
     */
    @PutMapping("/members/{userId}/audio")
    public ResponseEntity<ApiResponse<Void>> controlAudio(
            @PathVariable String meetingId,
            @PathVariable String userId,
            @RequestBody AudioControlRequest request) {
        
        studyMeetingService.updateMemberAudio(meetingId, userId, request);
        return ResponseEntity.ok(ApiResponse.success("음성 설정이 변경되었습니다.", null));
    }
    
    /**
     * 화면공유 시작
     */
    @PostMapping("/screen-share/start")
    public ResponseEntity<ApiResponse<Void>> startScreenShare(
            @PathVariable String meetingId,
            @RequestParam String userId) {
        
        studyMeetingService.startScreenShare(meetingId, userId);
        return ResponseEntity.ok(ApiResponse.success("화면공유가 시작되었습니다.", null));
    }
    
    /**
     * 화면공유 종료
     */
    @PostMapping("/screen-share/stop")
    public ResponseEntity<ApiResponse<Void>> stopScreenShare(
            @PathVariable String meetingId,
            @RequestParam String userId) {
        
        studyMeetingService.stopScreenShare(meetingId, userId);
        return ResponseEntity.ok(ApiResponse.success("화면공유가 종료되었습니다.", null));
    }
    
    /**
     * 화면공유 상태 조회
     */
    @GetMapping("/screen-share")
    public ResponseEntity<ApiResponse<ScreenShareStatus>> getScreenShareStatus(
            @PathVariable String meetingId) {
        
        MeetingStatusResponse response = studyMeetingService.getMeetingStatus(meetingId);
        return ResponseEntity.ok(ApiResponse.success("화면공유 상태 조회 성공", response.getScreenShareStatus()));
    }
    
    /**
     * 미팅 상태 조회
     */
    @GetMapping("/status")
    public ResponseEntity<ApiResponse<MeetingStatusResponse>> getMeetingStatus(
            @PathVariable String meetingId) {
        
        MeetingStatusResponse response = studyMeetingService.getMeetingStatus(meetingId);
        return ResponseEntity.ok(ApiResponse.success("미팅 상태 조회 성공", response));
    }
    
    /**
     * 현재 참가자 목록 조회
     */
    @GetMapping("/members")
    public ResponseEntity<ApiResponse<MeetingStatusResponse>> getMembers(
            @PathVariable String meetingId) {
        
        MeetingStatusResponse response = studyMeetingService.getMeetingStatus(meetingId);
        return ResponseEntity.ok(ApiResponse.success("참가자 목록 조회 성공", response));
    }
}