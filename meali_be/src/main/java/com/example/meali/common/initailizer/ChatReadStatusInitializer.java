package com.example.meali.common.initailizer;

import com.example.meali.chat.entity.ChatReadStatus;
import com.example.meali.chat.repository.ChatReadStatusRepository;
import com.example.meali.room.repository.RoomRepository;
import com.example.meali.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
@Order(5)
public class ChatReadStatusInitializer implements DataInitializer {

    private final ChatReadStatusRepository chatReadStatusRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;

    @Override
    public void initialize() {
        String mentorId = userRepository.findAll().stream()
                .filter(user -> "MENTOR".equals(user.getRole())).findFirst()
                .orElseThrow(() -> new IllegalStateException("멘토 데이터가 없습니다."))
                .getId();
        String menteeId = userRepository.findAll().stream()
                .filter(user -> "MENTEE".equals(user.getRole())).findFirst()
                .orElseThrow(() -> new IllegalStateException("멘티 데이터가 없습니다."))
                .getId();
        String roomId = roomRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("Room 데이터가 없습니다."))
                .getId();

        // 멘토 읽음 상태
        if (!chatReadStatusRepository.existsByRoomIdAndUserId(roomId, mentorId)) {
            chatReadStatusRepository.save(ChatReadStatus.builder()
                    .roomId(roomId)
                    .userId(mentorId)
                    .lastReadTime(LocalDateTime.now())
                    .build());
        }

        // 멘티 읽음 상태
        if (!chatReadStatusRepository.existsByRoomIdAndUserId(roomId, menteeId)) {
            chatReadStatusRepository.save(ChatReadStatus.builder()
                    .roomId(roomId)
                    .userId(menteeId)
                    .lastReadTime(LocalDateTime.now())
                    .build());
        }

        log.info("ChatReadStatus 초기 데이터 삽입 완료");
        log.info("roomId: {}\nmentorId: {}\nmenteeId: {}", roomId, mentorId, menteeId);
    }
}