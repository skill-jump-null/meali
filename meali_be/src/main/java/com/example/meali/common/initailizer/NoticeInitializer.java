package com.example.meali.common.initailizer;

import com.example.meali.notice.entity.Notice;
import com.example.meali.notice.repository.NoticeRepository;
import com.example.meali.room.repository.RoomRepository;
import com.example.meali.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.LocalDate;


@Order(3)
@Component
@RequiredArgsConstructor
public class NoticeInitializer implements DataInitializer {

    private final NoticeRepository noticeRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;

    @Override
    public void initialize() {
        if (noticeRepository.count() == 0) {
            Notice notice = Notice.builder()
                    .room(roomRepository.findAll().stream().findFirst().orElse(null))
                    .user(userRepository.findByEmail("mentor1@example.com").orElseThrow())
                    .title("첫 번째 공지")
                    .content("이번 주 스터디는 화요일에 진행됩니다.")
                    .startDate(LocalDate.of(2025, 7, 21))
                    .endDate(LocalDate.of(2025, 7, 25))
                    .file("https://example.com/file1.pdf")
                    .build();
            noticeRepository.save(notice);
        }
    }
}
