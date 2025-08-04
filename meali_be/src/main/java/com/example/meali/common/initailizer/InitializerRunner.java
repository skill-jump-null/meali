package com.example.meali.common.initailizer;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
@Profile({"local", "prod"})
public class InitializerRunner implements CommandLineRunner {

    private final List<DataInitializer> initializers;

    @Override
    public void run(String... args) {
        initializers.forEach(DataInitializer::initialize);
        log.info("모든 초기 데이터 삽입 완료");
    }
}