package com.example.meali.problem.controller;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.problem.dto.ProblemDetailResponse;
import com.example.meali.problem.dto.ProblemListResponse;
import com.example.meali.problem.dto.SolutionUpdateRequest;
import com.example.meali.problem.dto.SolutionVisibilityRequest;
import com.example.meali.problem.service.ProblemService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "문제 관리", description = "AI 문제 관련 API")
@RestController
@RequestMapping("/api/rooms/{roomId}/problems")
@RequiredArgsConstructor
public class ProblemController {

    private final ProblemService problemService;

    @Operation(summary = "문제 목록 조회", description = "방의 AI 문제 목록을 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<ProblemListResponse>>> getProblemList(@PathVariable String roomId) {
        List<ProblemListResponse> problems = problemService.getProblemList(roomId);
        return ResponseEntity.ok(ApiResponse.success("문제 목록 조회 성공", problems));
    }

    @Operation(summary = "문제 상세 조회", description = "특정 문제의 상세 정보를 조회합니다.")
    @GetMapping("/{problemId}")
    public ResponseEntity<ApiResponse<ProblemDetailResponse>> getProblemDetail(
            @PathVariable String roomId,
            @PathVariable String problemId) {
        ProblemDetailResponse problem = problemService.getProblemDetail(roomId, problemId);
        return ResponseEntity.ok(ApiResponse.success("문제 상세 조회 성공", problem));
    }

    @Operation(summary = "문제 삭제", description = "AI 문제를 삭제합니다.")
    @DeleteMapping("/{problemId}")
    public ResponseEntity<ApiResponse<Void>> deleteProblem(
            @PathVariable String roomId,
            @PathVariable String problemId) {
        problemService.deleteProblem(roomId, problemId);
        return ResponseEntity.ok(ApiResponse.success("문제 삭제 성공", null));
    }

    @Operation(summary = "문제 해설 조회", description = "문제의 해설을 조회합니다.")
    @GetMapping("/{problemId}/solution")
    public ResponseEntity<ApiResponse<String>> getProblemSolution(
            @PathVariable String roomId,
            @PathVariable String problemId) {
        String solution = problemService.getProblemSolution(roomId, problemId);
        return ResponseEntity.ok(ApiResponse.success("해설 조회 성공", solution));
    }

    @Operation(summary = "문제 해설 수정", description = "문제의 해설을 수정합니다.")
    @PutMapping("/{problemId}/solution")
    public ResponseEntity<ApiResponse<Void>> updateProblemSolution(
            @PathVariable String roomId,
            @PathVariable String problemId,
            @RequestBody SolutionUpdateRequest request) {
        problemService.updateProblemSolution(roomId, problemId, request);
        return ResponseEntity.ok(ApiResponse.success("해설 수정 성공", null));
    }

    @Operation(summary = "해설 공개 설정", description = "문제 해설의 공개 여부를 설정합니다.")
    @PutMapping("/{problemId}/solution/visibility")
    public ResponseEntity<ApiResponse<Void>> updateSolutionVisibility(
            @PathVariable String roomId,
            @PathVariable String problemId,
            @RequestBody SolutionVisibilityRequest request) {
        problemService.updateSolutionVisibility(roomId, problemId, request);
        return ResponseEntity.ok(ApiResponse.success("해설 공개 설정 성공", null));
    }

    @Operation(summary = "내 문제 목록 조회", description = "현재 사용자가 생성한 문제 목록을 조회합니다.")
    @GetMapping("/my-problems")
    public ResponseEntity<ApiResponse<List<ProblemListResponse>>> getMyProblems() {
        // JWT에서 userId 추출 (실제 구현에서는 SecurityContextHolder 사용)
        String userId = "USER-001"; // 임시 값
        List<ProblemListResponse> problems = problemService.getProblemsByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success("내가 생성한 문제 목록 조회 성공", problems));
    }
}
