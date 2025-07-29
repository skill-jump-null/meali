package com.example.meali.problem.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.problem.dto.ProblemDetailResponse;
import com.example.meali.problem.dto.ProblemListResponse;
import com.example.meali.problem.dto.SolutionUpdateRequest;
import com.example.meali.problem.dto.SolutionVisibilityRequest;
import com.example.meali.problem.entity.Problem;
import com.example.meali.problem.repository.ProblemRepository;
import com.example.meali.problem.repository.RoomProblemRepository;
import com.example.meali.room.service.RoomService;
import com.example.meali.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProblemService {

    private final ProblemRepository problemRepository;
    private final RoomProblemRepository roomProblemRepository;
    private final RoomService roomService;
    private final UserService userService;

    /**
     * 방별 문제 목록 조회
     */
    public List<ProblemListResponse> getProblemList(String roomId) {
        // 방 존재 확인
        roomService.validateRoomExists(roomId);

        // 문제 목록 조회 (RoomProblemRepository 사용)
        List<Problem> problems = roomProblemRepository.findProblemsByRoomId(roomId);
        
        return problems.stream()
                .map(this::convertToProblemListResponse)
                .collect(Collectors.toList());
    }

    /**
     * 특정 문제 상세 조회
     */
    public ProblemDetailResponse getProblemDetail(String roomId, String problemId) {
        // 방 존재 확인
        roomService.validateRoomExists(roomId);

        // 문제 조회 (RoomProblemRepository 사용)
        Problem problem = roomProblemRepository.findProblemByRoomIdAndProblemId(roomId, problemId)
                .orElseThrow(() -> new CustomException(ErrorCode.PROBLEM_005));

        return convertToProblemDetailResponse(problem);
    }

    /**
     * 문제 삭제 (멘토만 가능)
     */
    @Transactional
    public void deleteProblem(String roomId, String problemId) {
        // 현재 사용자 정보 가져오기
        String userId = getCurrentUserId();
        
        // 멘토 권한 확인
        userService.validateMentorRole(userId);

        // 방 존재 확인
        roomService.validateRoomExists(roomId);

        // 문제 조회 (RoomProblemRepository 사용)
        Problem problem = roomProblemRepository.findProblemByRoomIdAndProblemId(roomId, problemId)
                .orElseThrow(() -> new CustomException(ErrorCode.PROBLEM_005));

        // 문제 삭제
        problemRepository.delete(problem);
    }

    /**
     * 문제 해설 조회
     */
    public String getProblemSolution(String roomId, String problemId) {
        // 방 존재 확인
        roomService.validateRoomExists(roomId);

        // 문제 조회 (RoomProblemRepository 사용)
        Problem problem = roomProblemRepository.findProblemByRoomIdAndProblemId(roomId, problemId)
                .orElseThrow(() -> new CustomException(ErrorCode.PROBLEM_005));

        // 해설이 없으면 예외 발생
        if (problem.getAnswer() == null || problem.getAnswer().trim().isEmpty()) {
            throw new CustomException(ErrorCode.PROBLEM_008);
        }

        // 해설 공개 여부 확인
        if (!problem.isAnswerVisibility()) {
            throw new CustomException(ErrorCode.PROBLEM_007);
        }

        return problem.getAnswer();
    }

    /**
     * 문제 해설 수정 (멘토만 가능)
     */
    @Transactional
    public void updateProblemSolution(String roomId, String problemId, SolutionUpdateRequest request) {
        // 현재 사용자 정보 가져오기
        String userId = getCurrentUserId();
        
        // 멘토 권한 확인
        userService.validateMentorRole(userId);

        // 해설 내용 검증
        if (request.getAnswer() == null || request.getAnswer().trim().isEmpty()) {
            throw new CustomException(ErrorCode.PROBLEM_009);
        }

        // 방 존재 확인
        roomService.validateRoomExists(roomId);

        // 문제 조회 (RoomProblemRepository 사용)
        Problem problem = roomProblemRepository.findProblemByRoomIdAndProblemId(roomId, problemId)
                .orElseThrow(() -> new CustomException(ErrorCode.PROBLEM_005));

        // 해설 수정
        problem.updateAnswer(request.getAnswer());
    }

    /**
     * 해설 공개 여부 설정 (멘토만 가능)
     */
    @Transactional
    public void updateSolutionVisibility(String roomId, String problemId, SolutionVisibilityRequest request) {
        // 현재 사용자 정보 가져오기
        String userId = getCurrentUserId();
        
        // 멘토 권한 확인
        userService.validateMentorRole(userId);

        // 방 존재 확인
        roomService.validateRoomExists(roomId);

        // 문제 조회 (RoomProblemRepository 사용)
        Problem problem = roomProblemRepository.findProblemByRoomIdAndProblemId(roomId, problemId)
                .orElseThrow(() -> new CustomException(ErrorCode.PROBLEM_005));

        // 공개 여부 설정
        problem.updateAnswerVisibility(request.isAnswerVisibility());
    }

    /**
     * 사용자가 생성한 문제 목록 조회
     */
    public List<ProblemListResponse> getProblemsByUserId(String userId) {
        // 사용자 존재 확인
        userService.existsById(userId);

        // 문제 목록 조회 (ProblemRepository 사용)
        List<Problem> problems = problemRepository.findByCreatedBy(userId);
        
        return problems.stream()
                .map(this::convertToProblemListResponse)
                .collect(Collectors.toList());
    }

    /**
     * 현재 사용자 ID 가져오기
     */
    private String getCurrentUserId() {
        return SecurityContextHolder.getContext().getAuthentication().getName();
    }

    /**
     * ProblemListResponse로 변환
     */
    private ProblemListResponse convertToProblemListResponse(Problem problem) {
        return ProblemListResponse.builder()
                .id(problem.getId())
                .title(problem.getTitle())
                .image(problem.getImage())
                .createdBy(problem.getCreatedBy())
                .createdAt(problem.getCreatedAt())
                .updatedAt(problem.getUpdatedAt())
                .build();
    }

    /**
     * ProblemDetailResponse로 변환
     */
    private ProblemDetailResponse convertToProblemDetailResponse(Problem problem) {
        return ProblemDetailResponse.builder()
                .id(problem.getId())
                .title(problem.getTitle())
                .image(problem.getImage())
                .question(problem.getQuestion())
                .answer(problem.getAnswer())
                .answerVisibility(problem.isAnswerVisibility())
                .annotation(problem.getAnnotation())
                .createdBy(problem.getCreatedBy())
                .createdAt(problem.getCreatedAt())
                .updatedAt(problem.getUpdatedAt())
                .build();
    }
} 