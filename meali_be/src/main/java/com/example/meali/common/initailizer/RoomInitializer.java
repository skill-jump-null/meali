package com.example.meali.common.initailizer;

import com.example.meali.room.entity.Room;
import com.example.meali.room.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Order(2)
@Slf4j
public class RoomInitializer implements DataInitializer {

    private final RoomRepository roomRepository;

    @Override
    public void initialize() {

            roomRepository.save(Room.builder()
                    .participantCount(5)
                    .title("Java 스터디")
                    .createdAt(LocalDateTime.now())
                    .expiredAt(LocalDateTime.of(2025,7,28,0,0))
                    .build());
            log.info("Room 초기 데이터 삽입 완료");

    }
}