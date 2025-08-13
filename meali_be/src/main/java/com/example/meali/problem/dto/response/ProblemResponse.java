package com.example.meali.problem.dto.response;

import com.example.meali.problem.entity.Problem;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProblemResponse {
    private String id;
    private String subject;
    private String title;
    private String thumbnailUrl;
    private String problem;
    private String answer;    // 정답 필드 추가
    private String error;

    // 성공 응답 생성 (English/Korean용 - answer 포함)
    public static ProblemResponse success(Problem problem) {
        return ProblemResponse.builder()
                .id(problem.getId())
                .subject(problem.getSubject().getName())
                .title(problem.getTitle())
                .thumbnailUrl(problem.getThumbnailUrl())
                .problem(problem.getQuestion())
                .answer(problem.getAnswer())
                .build();
    }

    // 에러 응답 생성
    public static ProblemResponse error(String error) {
        return ProblemResponse.builder()
                .error(error)
                .build();
    }
}