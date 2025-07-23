package com.example.meali.meeting.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.meeting.domain.MeetingStatus;
import com.example.meali.meeting.domain.StudyMeetingSession;
import com.example.meali.meeting.dto.*;
import com.example.meali.meeting.repository.MeetingSessionRepository;
import com.example.meali.websocket.service.AnnotationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class StudyMeetingService {
    
    private final MeetingSessionRepository meetingSessionRepository;
    private final AnnotationService annotationService;
    
    public MeetingEnterResponse enterMeeting(String meetingId, MeetingEnterRequest request) {
        log.info("사용자 {}가 미팅 {}에 입장 시도", request.getUserId(), meetingId);
        
        StudyMeetingSession session = meetingSessionRepository.findByMeetingId(meetingId)
            .orElseGet(() -> createNewMeetingSession(meetingId));
        
        // 이미 참여 중인지 확인
        if (session.isMember(request.getUserId())) {
            throw new CustomException(ErrorCode.MEETING_008); // 이미 참여 중
        }
        
        // 최대 인원 확인
        if (session.getMembers().size() >= 10) {
            throw new CustomException(ErrorCode.MEETING_009); // 최대 인원 초과
        }
        
        // 멤버 추가
        MeetingMember member = MeetingMember.builder()
            .userId(request.getUserId())
            .userName(request.getUserName())
            .audioEnabled(request.isAudioEnabled())
            .videoEnabled(request.isVideoEnabled())
            .joinedAt(LocalDateTime.now())
            .build();
        
        session.addMember(member);
        meetingSessionRepository.save(session);
        
        log.info("사용자 {}가 미팅 {}에 성공적으로 입장. 현재 참여자 수: {}", 
                request.getUserId(), meetingId, session.getMembers().size());
        
        return MeetingEnterResponse.builder()
            .meetingId(meetingId)
            .sessionId(session.getSessionId())
            .currentMembers(new ArrayList<>(session.getMembers()))
            .screenShareStatus(session.getScreenShareStatus())
            .meetingSettings(MeetingSettings.builder().build()) // 기본 설정
            .build();
    }
    
    public void leaveMeeting(String meetingId, String userId) {
        log.info("사용자 {}가 미팅 {}에서 나가기 시도", userId, meetingId);
        
        StudyMeetingSession session = meetingSessionRepository.findByMeetingId(meetingId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEETING_002)); // 존재하지 않는 미팅
        
        if (!session.isMember(userId)) {
            throw new CustomException(ErrorCode.MEETING_001); // 미팅 멤버가 아님
        }
        
        // 화면공유자가 나가는 경우 화면공유 중지 및 주석 삭제
        if (userId.equals(session.getScreenShareUserId())) {
            session.stopScreenShare();
            annotationService.clearAnnotations(meetingId);
            log.info("화면공유자 {}가 나가서 화면공유가 중지되고 주석이 삭제됨", userId);
        }
        
        session.removeMember(userId);
        
        // 마지막 참가자가 나가면 세션 삭제
        if (session.getMembers().isEmpty()) {
            meetingSessionRepository.delete(meetingId);
            annotationService.cleanupRoomAnnotations(meetingId);
            log.info("미팅 {}의 마지막 참가자가 나가서 세션과 주석이 삭제됨", meetingId);
        } else {
            meetingSessionRepository.save(session);
            log.info("사용자 {}가 미팅 {}에서 나감. 현재 참여자 수: {}", 
                    userId, meetingId, session.getMembers().size());
        }
    }
    
    public void updateMemberAudio(String meetingId, String userId, AudioControlRequest request) {
        StudyMeetingSession session = meetingSessionRepository.findByMeetingId(meetingId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEETING_002));
        
        if (!session.isMember(userId)) {
            throw new CustomException(ErrorCode.MEETING_001);
        }
        
        session.updateMemberAudio(userId, request.isEnabled());
        meetingSessionRepository.save(session);
        
        log.info("사용자 {}의 오디오 상태가 {}로 변경됨", userId, request.isEnabled());
    }
    
    public void startScreenShare(String meetingId, String userId) {
        StudyMeetingSession session = meetingSessionRepository.findByMeetingId(meetingId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEETING_002));
        
        if (!session.isMember(userId)) {
            throw new CustomException(ErrorCode.MEETING_001);
        }
        
        if (session.isScreenShareActive()) {
            throw new CustomException(ErrorCode.MEETING_003); // 이미 화면공유가 진행 중
        }
        
        session.startScreenShare(userId);
        meetingSessionRepository.save(session);
        
        log.info("화면공유 시작 - 미팅: {}, 사용자: {}", meetingId, userId);
    }
    
    public void stopScreenShare(String meetingId, String userId) {
        StudyMeetingSession session = meetingSessionRepository.findByMeetingId(meetingId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEETING_002));
        
        if (!session.isMember(userId)) {
            throw new CustomException(ErrorCode.MEETING_001);
        }
        
        // 화면공유자만 종료 가능
        if (!userId.equals(session.getScreenShareUserId())) {
            throw new CustomException(ErrorCode.MEETING_004); // 화면공유 권한이 없음
        }
        
        session.stopScreenShare();
        meetingSessionRepository.save(session);
        
        // 화면공유 종료시 관련 주석들도 삭제
        annotationService.clearAnnotations(meetingId);
        
        log.info("화면공유 종료 - 미팅: {}, 사용자: {}", meetingId, userId);
    }
    
    public MeetingStatusResponse getMeetingStatus(String meetingId) {
        StudyMeetingSession session = meetingSessionRepository.findByMeetingId(meetingId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEETING_002));
        
        return MeetingStatusResponse.builder()
            .meetingId(meetingId)
            .status(session.getStatus())
            .memberCount(session.getMembers().size())
            .members(new ArrayList<>(session.getMembers()))
            .screenShareStatus(session.getScreenShareStatus())
            .createdAt(session.getCreatedAt())
            .lastActiveAt(session.getLastActiveAt())
            .build();
    }
    
    private StudyMeetingSession createNewMeetingSession(String meetingId) {
        StudyMeetingSession session = new StudyMeetingSession();
        session.setMeetingId(meetingId);
        session.setSessionId(UUID.randomUUID().toString());
        session.setCreatedAt(LocalDateTime.now());
        session.setLastActiveAt(LocalDateTime.now());
        session.setStatus(MeetingStatus.ACTIVE);
        
        log.info("새로운 미팅 세션이 생성됨: {}", meetingId);
        return session;
    }
}