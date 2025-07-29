package com.example.meali.problem.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProblemListResponse {
    private String id;
    private String title;
    private String image;
    private String createdBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
} 