package com.example.meali.common.initailizer;

import com.example.meali.user.entity.User;
import com.example.meali.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;


@Slf4j
@Component
@RequiredArgsConstructor
@Order(1)
public class UserInitializer implements DataInitializer {

    private final UserRepository userRepository;

    @Override
    public void initialize() {

            userRepository.save(User.builder()
                    .email("mentor1@example.com")
                    .password("password")
                    .name("멘토1")
                    .profileImage("https://example.com/profile1.jpg")
                    .role("MENTOR")
                    .build());
            log.info("User 초기 데이터 삽입 완료");

    }
}