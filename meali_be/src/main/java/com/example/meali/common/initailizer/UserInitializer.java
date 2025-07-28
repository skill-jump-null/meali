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
import org.springframework.security.crypto.password.PasswordEncoder;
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
    private final PasswordEncoder passwordEncoder;

    @Override
    public void initialize() {
//        userRepository.save(User.builder()
//                .email("mentor1@example.com")
//                .password("mentor1")
//                .name("멘토1")
//                .profileImage("https://example.com/profile1.jpg")
//                .role("MENTOR")
//                .build());

        userRepository.save(User.builder()
                .email("admin1@example.com")
                .password(passwordEncoder.encode("admin1"))
                .name("관리자1")
                .phoneNumber("010-0000-0000")
                .role("ADMIN")
                .build());

        userRepository.save(User.builder()
                .email("admin2@example.com")
                .password(passwordEncoder.encode("admin2"))
                .name("관리자2")
                .phoneNumber("010-0002-0002")
                .role("ADMIN")
                .build());

        userRepository.save(User.builder()
                .email("admin3@example.com")
                .password(passwordEncoder.encode("admin3"))
                .name("관리자3")
                .phoneNumber("010-0003-0003")
                .role("ADMIN")
                .build());

        Parent parent1 = parentRepository.save(Parent.builder()
                .name("멘티1엄마")
                .phoneNumber("010-3333-3333")
                .relation("모")
                .build());

        Teacher teacher1 = teacherRepository.save(Teacher.builder()
                .name("멘티1쌤")
                .phoneNumber("010-4444-4444")
                .build());

        userRepository.save(User.builder()
                .email("mentee1@example.com")
                .password(passwordEncoder.encode("mentee1"))
                .name("멘티1")
                .phoneNumber("010-5555-5555")
                .parentId(parent1.getId())
                .school("강남중학교")
                .grade("2학년")
                .birth(LocalDate.of(2009, 5, 10))
                .sex("F")
                .teacherId(teacher1.getId())
                .role("MENTEE")
                .build());

        userRepository.save(User.builder()
                .email("mentor1@example.com")
                .password(passwordEncoder.encode("mentor1"))
                .name("멘토1")
                .phoneNumber("010-1111-1111")
                .school("서울대학교")
                .grade("컴퓨터공학과 3학년")
                .birth(LocalDate.of(2001, 3, 15))
                .sex("M")
                .role("MENTOR")
                .build());


        log.info("User 초기 데이터 삽입 완료");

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