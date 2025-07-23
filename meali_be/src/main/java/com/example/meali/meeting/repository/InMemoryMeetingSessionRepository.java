package com.example.meali.meeting.repository;

import com.example.meali.meeting.domain.MeetingStatus;
import com.example.meali.meeting.domain.StudyMeetingSession;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Repository
@ConditionalOnMissingBean(name = "redisMeetingSessionRepository")
public class InMemoryMeetingSessionRepository implements MeetingSessionRepository {
    
    private final Map<String, StudyMeetingSession> sessions = new ConcurrentHashMap<>();
    
    @Override
    public Optional<StudyMeetingSession> findByMeetingId(String meetingId) {
        return Optional.ofNullable(sessions.get(meetingId));
    }
    
    @Override
    public void save(StudyMeetingSession session) {
        sessions.put(session.getMeetingId(), session);
    }
    
    @Override
    public void delete(String meetingId) {
        sessions.remove(meetingId);
    }
    
    @Override
    public List<StudyMeetingSession> findAllActive() {
        return sessions.values().stream()
            .filter(session -> session.getStatus() == MeetingStatus.ACTIVE)
            .collect(Collectors.toList());
    }
}