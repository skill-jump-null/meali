package com.example.meali.meeting.repository;

import com.example.meali.meeting.domain.StudyMeetingSession;

import java.util.List;
import java.util.Optional;

public interface MeetingSessionRepository {
    Optional<StudyMeetingSession> findByMeetingId(String meetingId);
    void save(StudyMeetingSession session);
    void delete(String meetingId);
    List<StudyMeetingSession> findAllActive();
}