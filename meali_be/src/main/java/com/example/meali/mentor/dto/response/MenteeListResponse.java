package com.example.meali.mentor.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MenteeListResponse {
    private List<MenteeResponse> students;

    public static MenteeListResponse from(List<MenteeResponse> mentees) {
        return MenteeListResponse.builder()
                .students(mentees)
                .build();
    }
}