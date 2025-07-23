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
        //  User, Room 데이터 먼저 가져오기
        var user = userRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("User 데이터가 없습니다."));
        var room = roomRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new IllegalStateException("Room 데이터가 없습니다."));
        RoomMemberId roomMemberId = new RoomMemberId(room.getId(), user.getId());

        //  RoomMember 생성
        if (!roomMemberRepository.existsById(roomMemberId)) {
            RoomMember roomMember = RoomMember.builder()
                    .id(roomMemberId) //  복합키 직접 세팅
                    .room(room)
                    .user(user)
                    .build();

            roomMemberRepository.save(roomMember);
            log.info(" RoomMember 초기 데이터 삽입 완료");
        } else {
            log.info(" RoomMember 이미 존재, 초기화 건너뜀");
        }
    }
}