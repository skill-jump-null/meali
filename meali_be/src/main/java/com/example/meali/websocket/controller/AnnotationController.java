package com.example.meali.websocket.controller;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.websocket.dto.AddAnnotationRequest;
import com.example.meali.websocket.dto.AddAnnotationResponse;
import com.example.meali.websocket.dto.AnnotationSyncResponse;
import com.example.meali.websocket.service.AnnotationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/meetings/{meetingId}/annotations")
@RequiredArgsConstructor
@Slf4j
public class AnnotationController {
    
    private final AnnotationService annotationService;
    
    /**
     * 화면 주석 추가
     */
    @PostMapping
    public ResponseEntity<ApiResponse<AddAnnotationResponse>> addAnnotation(
            @PathVariable String meetingId,
            @RequestBody AddAnnotationRequest request) {
        
        AddAnnotationResponse response = annotationService.addAnnotation(meetingId, request);
        return ResponseEntity.ok(ApiResponse.success("주석이 성공적으로 추가되었습니다.", response));
    }
    
    /**
     * 화면 주석 삭제
     */
    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> deleteAnnotation(
            @PathVariable String meetingId,
            @RequestParam String userId,
            @RequestParam String annotationId) {
        
        annotationService.deleteAnnotation(meetingId, userId, annotationId);
        return ResponseEntity.ok(ApiResponse.success("주석이 성공적으로 삭제되었습니다.", null));
    }
    
    /**
     * 현재 주석 목록 조회 (중간 참가자용)
     */
    @GetMapping
    public ResponseEntity<ApiResponse<AnnotationSyncResponse>> getCurrentAnnotations(
            @PathVariable String meetingId) {
        
        AnnotationSyncResponse response = annotationService.getCurrentAnnotations(meetingId);
        return ResponseEntity.ok(ApiResponse.success("현재 주석 목록 조회 성공", response));
    }
    
    /**
     * 모든 주석 삭제
     */
    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse<Void>> clearAllAnnotations(
            @PathVariable String meetingId,
            @RequestParam String userId) {
        
        annotationService.clearAnnotations(meetingId);
        return ResponseEntity.ok(ApiResponse.success("모든 주석이 삭제되었습니다.", null));
    }
}