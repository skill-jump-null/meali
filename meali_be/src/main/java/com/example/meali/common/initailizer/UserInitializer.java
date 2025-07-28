package com.example.meali.common.initailizer;

import com.example.meali.user.entity.Parent;
import com.example.meali.user.entity.Teacher;
import com.example.meali.user.entity.User;
import com.example.meali.user.repository.ParentRepository;
import com.example.meali.user.repository.TeacherRepository;
import com.example.meali.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.LocalDate;


@Slf4j
@Component
@RequiredArgsConstructor
@Order(1)
public class UserInitializer implements DataInitializer {

    private final UserRepository userRepository;
    private final ParentRepository parentRepository;
    private final TeacherRepository teacherRepository;

    @Override
    public void initialize() {
        // 부모 생성
        Parent parent = Parent.builder()
                .id("622fbef8-9f23-4c8a-8509-35afa4362bed")
                .name("김학부")
                .phoneNumber("010-1111-2222")
                .relation("모")
                .build();
        parentRepository.save(parent);

        // 교사 생성
        Teacher teacher = Teacher.builder()
                .id("f704d385-0303-4cf6-9157-97fae00e3250")
                .name("이선생")
                .phoneNumber("010-3333-4444")
                .build();
        teacherRepository.save(teacher);

        // 멘토 생성
        userRepository.save(User.builder()
                .email("mentor1@example.com")
                .password("1234")
                .name("박멘토")
                .phoneNumber("010-5555-6666")
                .role("MENTOR")
                .school("서울대학교")
                .grade("3학년")
                .build());

        // 멘티 생성
        userRepository.save(User.builder()
                .email("mentee1@example.com")
                .password("1234")
                .name("최멘티")
                .phoneNumber("010-7777-8888")
                .parentId(parent.getId())
                .school("강남중학교")
                .grade("2학년")
                .birth(LocalDate.of(2010, 3, 15))
                .sex("F")
                .teacherId(teacher.getId())
                .role("MENTEE")
                .build());

        log.info("User 초기 데이터 삽입 완료");
    }
}