package com.example.meali.room.dto.response;

import com.example.meali.user.entity.User;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class MenteeInfo {
    private String name;
    private String school;
    private String grade;

    public static MenteeInfo from(User user) {
        return MenteeInfo.builder()
                .name(user.getName())
                .school(user.getSchool())
                .grade(user.getGrade())
                .build();
    }
}