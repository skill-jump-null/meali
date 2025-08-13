package com.example.meali.problem.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProblemRequest {
    private String imagePath;  // S3 이미지 URL
    private String subject;    // 과목 (math/english/korean)
}
