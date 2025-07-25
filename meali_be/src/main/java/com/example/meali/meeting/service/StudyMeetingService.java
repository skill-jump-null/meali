package com.example.meali.meeting.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.meeting.domain.MeetingStatus;
import com.example.meali.meeting.domain.StudyMeetingSession;
import com.example.meali.meeting.dto.*;
import com.example.meali.meeting.repository.MeetingSessionRepository;
import com.example.meali.user.repository.UserRepository;
import com.example.meali.user.entity.User;
import com.example.meali.meeting.handler.VideoCallWebSocketHandler;
import org.springframework.beans.factory.annotation.Autowired;
import com.example.meali.room.service.RoomService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import com.example.meali.meeting.dto.AnnotationMessage;

@Service
@RequiredArgsConstructor
@Slf4j
public class StudyMeetingService {
    
    private final MeetingSessionRepository meetingSessionRepository;
    private final AnnotationService annotationService;
    private final RoomService roomService;
    private final UserRepository userRepository;
    @Autowired
    private VideoCallWebSocketHandler videoCallWebSocketHandler;
    
    public MeetingEnterResponse enterMeeting(String meetingId, MeetingEnterRequest request) {
        log.info("사용자 {}가 미팅 {}에 입장 시도", request.getUserId(), meetingId);
        roomService.getRoomByIdForUser(meetingId, request.getUserId());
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
    
    public void updateMemberAudio(String meetingId, String currentUserId, String targetUserId, AudioControlRequest request) {
        StudyMeetingSession session = meetingSessionRepository.findByMeetingId(meetingId)
            .orElseThrow(() -> new CustomException(ErrorCode.MEETING_002));
        
        if (!session.isMember(currentUserId)) {
            throw new CustomException(ErrorCode.MEETING_001);
        }
        // 권한 체크: MENTOR만 가능
        User user = userRepository.findById(currentUserId)
            .orElseThrow(() -> new CustomException(ErrorCode.USER_001));
        if (!"MENTOR".equals(user.getRole())) {
            throw new CustomException(ErrorCode.AUTH_002); // 접근 권한 없음
        }
        session.updateMemberAudio(targetUserId, request.isEnabled());
        meetingSessionRepository.save(session);
        log.info("{}(멘토)가 {}의 오디오 상태를 {}로 변경함", currentUserId, targetUserId, request.isEnabled());
        // WebSocket 브로드캐스트

        AnnotationMessage audioMsg = AnnotationMessage.builder()
            .type("audio_control")
            .userId(currentUserId)
            .targetUserId(targetUserId)
            .audioEnabled(request.isEnabled())
            .build();
            
        try {
            String msgJson = VideoCallWebSocketHandler.objectMapper.writeValueAsString(audioMsg);
            videoCallWebSocketHandler.broadcastToRoom(meetingId, new org.springframework.web.socket.TextMessage(msgJson), null);
        } catch (Exception e) {
            log.error("오디오 제어 WebSocket 브로드캐스트 실패: {}", e.getMessage(), e);
        }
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
        session.setCreatedAt(LocalDateTime.now());
        session.setLastActiveAt(LocalDateTime.now());
        session.setStatus(MeetingStatus.ACTIVE);
        
        log.info("새로운 미팅 세션이 생성됨: {}", meetingId);
        return session;
    }
}