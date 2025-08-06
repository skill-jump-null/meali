package com.example.meali.room.dto.response;

import com.example.meali.user.entity.User;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class MentorInfo {
    private String name;

    public static MentorInfo from(User user) {
        return MentorInfo.builder()
                .name(user.getName())
                .build();
    }
}