package com.example.meali.problem.dto.response;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProblemResponse {
    private String subject;
    private String problem;
    private String answer;    // 정답 필드 추가
    private String error;

    // 성공 응답 생성 (English/Korean용 - answer 포함)
    public static ProblemResponse success(String subject, String problem, String answer) {
        return ProblemResponse.builder()
                .subject(subject)
                .problem(problem)
                .answer(answer)
                .build();
    }

    // Math용 성공 응답 (S3 URL만 반환)
    public static ProblemResponse successMath(String subject, String problemUrl) {
        return ProblemResponse.builder()
                .subject(subject)
                .problem(problemUrl)
                .build();
    }

    // 에러 응답 생성
    public static ProblemResponse error(String error) {
        return ProblemResponse.builder()
                .error(error)
                .build();
    }
}