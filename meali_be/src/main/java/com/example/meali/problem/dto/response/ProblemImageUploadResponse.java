package com.example.meali.problem.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ProblemImageUploadResponse {
    private String imageUrl;
}