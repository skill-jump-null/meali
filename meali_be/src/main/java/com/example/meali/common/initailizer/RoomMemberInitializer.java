package com.example.meali.common.initailizer;

import com.example.meali.room.entity.RoomMember;
import com.example.meali.room.entity.RoomMemberId;
import com.example.meali.room.repository.RoomMemberRepository;
import com.example.meali.room.repository.RoomRepository;
import com.example.meali.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
@Order(4)
public class RoomMemberInitializer implements DataInitializer {

    private final RoomMemberRepository roomMemberRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;

    @Override
    public void initialize() {
        var mentor = userRepository.findAll().stream()
                .filter(user -> "MENTOR".equals(user.getRole())).findFirst()
                .orElseThrow(() -> new IllegalStateException("멘토 데이터가 없습니다."));
        var mentee = userRepository.findAll().stream()
                .filter(user -> "MENTEE".equals(user.getRole())).findFirst()
                .orElseThrow(() -> new IllegalStateException("멘티 데이터가 없습니다."));
        var room = roomRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("Room 데이터가 없습니다."));

        // 멘토 추가
        RoomMemberId mentorId = new RoomMemberId(room.getId(), mentor.getId());
        if (!roomMemberRepository.existsById(mentorId)) {
            roomMemberRepository.save(RoomMember.builder()
                    .id(mentorId)
                    .room(room)
                    .user(mentor)
                    .build());
        }

        // 멘티 추가
        RoomMemberId menteeId = new RoomMemberId(room.getId(), mentee.getId());
        if (!roomMemberRepository.existsById(menteeId)) {
            roomMemberRepository.save(RoomMember.builder()
                    .id(menteeId)
                    .room(room)
                    .user(mentee)
                    .build());
        }

        log.info("RoomMember 초기 데이터 삽입 완료");
    }
}