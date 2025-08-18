package com.example.meali.problem.entity;

import lombok.Getter;

import java.util.Arrays;

@Getter
public enum Subject {
    MATH("math", "수학"),
    ENGLISH("english", "영어"),
    KOREAN("korean", "국어");

    private final String name;
    private final String koreanName;

    Subject(String name, String koreanName){
        this.name = name;
        this.koreanName = koreanName;
    }

    public static Subject findByName(String name) {
        return Arrays.stream(values())
                .filter(s -> s.name.equals(name))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Invalid subject: " + name));
    }
}
