package com.example.meali.websocket.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.meeting.domain.StudyMeetingSession;
import com.example.meali.meeting.repository.MeetingSessionRepository;
import com.example.meali.websocket.domain.AnnotationData;
import com.example.meali.websocket.dto.AddAnnotationRequest;
import com.example.meali.websocket.dto.AddAnnotationResponse;
import com.example.meali.websocket.dto.AnnotationSyncResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
@RequiredArgsConstructor
@Slf4j
public class AnnotationService {
    
    private final MeetingSessionRepository meetingSessionRepository;
    
    // 방별 주석 데이터 저장 (메모리 기반)
    private final ConcurrentHashMap<String, List<AnnotationData>> meetingAnnotations = new ConcurrentHashMap<>();
    
    public AddAnnotationResponse addAnnotation(String meetingId, AddAnnotationRequest request) {
        log.info("미팅 {}에 주석 추가 시도 - 사용자: {}", meetingId, request.getUserId());
        
        // 미팅 세션 확인
        StudyMeetingSession session = meetingSessionRepository.findByMeetingId(meetingId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEETING_002));
        
        // 멤버 확인
        if (!session.isMember(request.getUserId())) {
            throw new CustomException(ErrorCode.MEETING_001);
        }
        
        // 화면공유 활성 확인
        if (!session.isScreenShareActive()) {
            throw new CustomException(ErrorCode.SCREEN_002); // 활성화된 화면 공유가 없습니다
        }
        
        // 주석 데이터 생성
        AnnotationData annotation = new AnnotationData();
        annotation.setAnnotationId(UUID.randomUUID().toString());
        annotation.setUserId(request.getUserId());
        annotation.setUserName(request.getUserName());
        annotation.setType(request.getType());
        annotation.setData(request.getData());
        annotation.setCreatedAt(LocalDateTime.now());
        annotation.setScreenWidth(request.getScreenWidth());
        annotation.setScreenHeight(request.getScreenHeight());
        
        // 상대 좌표로 정규화 (추후 다른 해상도에서 복원용)
        annotation.setNormalizedData(normalizeCoordinates(request.getData(), 
                                                          request.getScreenWidth(), 
                                                          request.getScreenHeight()));
        
        // 미팅별 주석 목록에 추가
        meetingAnnotations.computeIfAbsent(meetingId, k -> new CopyOnWriteArrayList<>()).add(annotation);
        
        log.info("주석이 성공적으로 추가됨 - ID: {}, 미팅: {}, 사용자: {}", 
                annotation.getAnnotationId(), meetingId, request.getUserId());
        
        return AddAnnotationResponse.builder()
            .annotationId(annotation.getAnnotationId())
            .success(true)
            .message("주석이 성공적으로 추가되었습니다.")
            .build();
    }
    
    public void deleteAnnotation(String meetingId, String userId, String annotationId) {
        log.info("미팅 {}에서 주석 삭제 시도 - ID: {}, 사용자: {}", meetingId, annotationId, userId);
        
        // 미팅 세션 확인
        StudyMeetingSession session = meetingSessionRepository.findByMeetingId(meetingId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEETING_002));
        
        // 멤버 확인
        if (!session.isMember(userId)) {
            throw new CustomException(ErrorCode.MEETING_001);
        }
        
        List<AnnotationData> annotations = meetingAnnotations.get(meetingId);
        if (annotations == null) {
            throw new CustomException(ErrorCode.ANNOTATION_002); // 존재하지 않는 주석
        }
        
        // 주석 찾기 및 권한 확인
        AnnotationData annotation = annotations.stream()
            .filter(a -> a.getAnnotationId().equals(annotationId))
            .findFirst()
            .orElseThrow(() -> new CustomException(ErrorCode.ANNOTATION_002));
        
        // 본인이 작성한 주석만 삭제 가능
        if (!annotation.getUserId().equals(userId)) {
            throw new CustomException(ErrorCode.ANNOTATION_003); // 본인이 작성한 주석만 삭제 가능
        }
        
        annotations.remove(annotation);
        
        log.info("주석이 성공적으로 삭제됨 - ID: {}, 미팅: {}, 사용자: {}", 
                annotationId, meetingId, userId);
    }
    
    public AnnotationSyncResponse getCurrentAnnotations(String meetingId) {
        log.info("미팅 {}의 현재 주석 목록 조회", meetingId);
        
        // 미팅 세션 확인
        StudyMeetingSession session = meetingSessionRepository.findByMeetingId(meetingId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEETING_002));
        
        List<AnnotationData> annotations = meetingAnnotations.getOrDefault(meetingId, new CopyOnWriteArrayList<>());
        
        return AnnotationSyncResponse.builder()
            .annotations(annotations)
            .screenShareUserId(session.getScreenShareUserId())
            .screenShareUserName(session.getScreenShareStatus().getSharerUserName())
            .screenShareActive(session.isScreenShareActive())
            .build();
    }
    
    public void clearAnnotations(String meetingId) {
        log.info("미팅 {}의 모든 주석 삭제", meetingId);
        meetingAnnotations.remove(meetingId);
    }
    
    public void cleanupRoomAnnotations(String meetingId) {
        log.info("미팅 {} 종료로 인한 주석 데이터 정리", meetingId);
        meetingAnnotations.remove(meetingId);
    }
    
    /**
     * 좌표를 상대 좌표(0.0~1.0)로 정규화
     */
    private Object normalizeCoordinates(Object data, Double screenWidth, Double screenHeight) {
        // 실제 구현에서는 타입별로 좌표 정규화 로직 필요
        // 여기서는 간단히 원본 데이터 반환
        return data;
    }
    
    /**
     * 상대 좌표를 절대 좌표로 복원
     */
    public Object denormalizeCoordinates(Object normalizedData, Double targetWidth, Double targetHeight) {
        // 실제 구현에서는 타입별로 좌표 복원 로직 필요
        return normalizedData;
    }
}