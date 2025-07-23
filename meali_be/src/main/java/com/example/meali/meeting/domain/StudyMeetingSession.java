package com.example.meali.meeting.domain;

import com.example.meali.meeting.dto.MeetingMember;
import com.example.meali.meeting.dto.ScreenShareStatus;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Getter
@Setter
public class StudyMeetingSession {
    private String meetingId;
    private String sessionId;
    private Set<MeetingMember> members = ConcurrentHashMap.newKeySet();
    private String screenShareUserId;
    private LocalDateTime screenShareStartedAt;
    private MeetingStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime lastActiveAt;
    
    public void addMember(MeetingMember member) {
        this.members.add(member);
        this.lastActiveAt = LocalDateTime.now();
    }
    
    public void removeMember(String userId) {
        this.members.removeIf(member -> member.getUserId().equals(userId));
        this.lastActiveAt = LocalDateTime.now();
    }
    
    public void updateMemberAudio(String userId, boolean enabled) {
        this.members.stream()
            .filter(member -> member.getUserId().equals(userId))
            .findFirst()
            .ifPresent(member -> {
                member.setAudioEnabled(enabled);
                this.lastActiveAt = LocalDateTime.now();
            });
    }
    
    public void startScreenShare(String userId) {
        this.screenShareUserId = userId;
        this.screenShareStartedAt = LocalDateTime.now();
        this.lastActiveAt = LocalDateTime.now();
    }
    
    public void stopScreenShare() {
        this.screenShareUserId = null;
        this.screenShareStartedAt = null;
        this.lastActiveAt = LocalDateTime.now();
    }
    
    public boolean isScreenShareActive() {
        return screenShareUserId != null;
    }
    
    public ScreenShareStatus getScreenShareStatus() {
        return ScreenShareStatus.builder()
            .isActive(isScreenShareActive())
            .sharerUserId(screenShareUserId)
            .sharerUserName(getSharerUserName())
            .startedAt(screenShareStartedAt)
            .build();
    }
    
    private String getSharerUserName() {
        if (!isScreenShareActive()) return null;
        
        return members.stream()
            .filter(member -> member.getUserId().equals(screenShareUserId))
            .findFirst()
            .map(MeetingMember::getUserName)
            .orElse(null);
    }
    
    public boolean isMember(String userId) {
        return members.stream()
            .anyMatch(member -> member.getUserId().equals(userId));
    }
}