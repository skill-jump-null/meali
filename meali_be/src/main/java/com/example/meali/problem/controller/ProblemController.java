package com.example.meali.problem.controller;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.common.security.CustomUserDetails;
import com.example.meali.problem.dto.request.ProblemRequest;
import com.example.meali.problem.dto.response.ProblemImageUploadResponse;
import com.example.meali.problem.dto.response.ProblemInfo;
import com.example.meali.problem.dto.response.ProblemResponse;
import com.example.meali.problem.service.ProblemService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/{roomId}/problems")
@RequiredArgsConstructor
@Tag(name = "Problem", description = "문제 생성 API")
public class ProblemController {
    
    private final ProblemService problemService;
    
    /**
     * S3 이미지 경로와 과목을 받아서 문제를 생성합니다.
     * 
     * @param request 이미지 경로와 과목 정보
     * @return 생성된 문제 정보
     */
    @PostMapping("/generate")
    @Operation(summary = "문제 생성", description = "S3 이미지와 과목을 기반으로 문제를 생성합니다.")
    public ResponseEntity<ApiResponse<ProblemResponse>> generateProblem(
            @PathVariable("roomId") String roomId,
            @Valid @RequestBody ProblemRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        log.info("문제 생성 API 호출: 이미지 경로={}, 과목={}", request.getImagePath(), request.getSubject());
        
        ProblemResponse response = problemService.generateProblem(roomId, request, userDetails.getUserId());
        
        if (response.getError() != null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.fail("PROBLEM_GENERATION_ERROR", response.getError()));
        }
        
        return ResponseEntity.ok(ApiResponse.success("문제가 성공적으로 생성되었습니다.", response));
    }

    @GetMapping
    @Operation(summary = "문제 전체 조회", description = "생성했던 모든 문제들을 조회합니다.")
    public ResponseEntity<ApiResponse<List<ProblemInfo>>> getProblems(
            @PathVariable("roomId") String roomId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        List<ProblemInfo> problemResponses = problemService.getAllProblems(roomId, userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("전체 문제 조회 성공", problemResponses));
    }

    @GetMapping("/{problemId}")
    @Operation(summary = "문제 상세 조회", description = "문제 상세 조회합니다.")
    public ResponseEntity<ApiResponse<ProblemResponse>> getProblem(
            @PathVariable("roomId") String roomId,
            @PathVariable("problemId") String problemId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        ProblemResponse response = problemService.getProblem(roomId, problemId, userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("문제 상세 조회 성공", response));
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ProblemImageUploadResponse>> uploadProblemImage(
            @PathVariable String roomId,
            @RequestParam("image") MultipartFile image) {

        String imageUrl = problemService.uploadProblemImage(roomId, image);

        ProblemImageUploadResponse response = ProblemImageUploadResponse.builder()
                .imageUrl(imageUrl)
                .build();

        return ResponseEntity.ok(ApiResponse.success("업로드 성공", response));
    }

    /**
     * 문제 생성 서비스 상태를 확인합니다.
     * 
     * @return 서비스 상태
     */
    @GetMapping("/health")
    @Operation(summary = "서비스 상태 확인", description = "문제 생성 서비스의 상태를 확인합니다.")
    public ResponseEntity<ApiResponse<String>> healthCheck() {
        return ResponseEntity.ok(ApiResponse.success("문제 생성 서비스가 정상적으로 실행 중입니다.", "정상"));
    }
}
