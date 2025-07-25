package com.example.meali.mentor.dto.response;

import com.example.meali.user.entity.User;
import com.example.meali.user.entity.Parent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MenteeResponse {
    private String id;
    private String email;
    private String name;
    private String profileImage;
    private String phoneNumber;
    private String school;
    private String grade;

    public static MenteeResponse from(User user) {
        return MenteeResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .profileImage(user.getProfileImage())
                .phoneNumber(user.getPhoneNumber())
                .school(user.getSchool())
                .grade(user.getGrade())
                .build();
    }
}