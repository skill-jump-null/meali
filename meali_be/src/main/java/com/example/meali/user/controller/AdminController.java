package com.example.meali.user.controller;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.common.validation.ValidCsvFile;
import com.example.meali.user.dto.request.admin.AdminRoomCreateRequest;
import com.example.meali.user.dto.request.admin.AdminRoomManageRequest;
import com.example.meali.user.dto.request.admin.AdminUserDeleteRequest;
import com.example.meali.user.dto.request.auth.SignUpRequest;
import com.example.meali.user.dto.request.profile.ProfileUpdateRequest;
import com.example.meali.user.dto.response.admin.*;
import com.example.meali.user.dto.response.auth.AuthResponse;
import com.example.meali.user.dto.response.profile.ProfileUpdateResponse;
import com.example.meali.user.entity.User;
import com.example.meali.user.service.AdminService;
import com.example.meali.user.service.AuthService;
import com.example.meali.user.service.CsvSignupService;
import com.example.meali.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * 관리자 전용 사용자 관리 API Controller
 * - 관리자 권한으로 회원가입 처리
 */
@Tag(name = "관리자", description = "관리자 전용 API")
@SecurityRequirement(name = "Bearer Authentication")
@Slf4j
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
//@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AuthService authService;
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final AdminService adminService;
    private final CsvSignupService csvSignupService;

    // 관리자 권한 회원가입
    @Operation(summary = "관리자 회원가입", description = "관리자 권한으로 새로운 사용자를 등록합니다.")
    @PostMapping("/users/signup")
    public ResponseEntity<ApiResponse<AuthResponse>> createUser(@Valid @RequestBody SignUpRequest request) {
        log.info("회원가입 요청: email={}, role={}", request.getEmail(),request.getRole());

        AuthResponse response = authService.signUp(request);
        log.info("회원가입 성공: userId={}, role={}",response.getUser().getUserId(),response.getUser().getRole());

        String message = switch (request.getRole().toUpperCase()){
            case "MENTEE" -> "멘티 회원가입 완료";
            case "MENTOR" -> "멘토 회원가입 완료";
            case "ADMIN" -> "관리자 회원가입 완료";
            default -> "회원가입 완료";
        };

        return ResponseEntity.ok(
                ApiResponse.success(message, response)
        );
    }

    // CSV 파일 기반 일괄 회원가입 API
    @PostMapping(value = "/users/csv-signup", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation( summary = "CSV 파일 기반 일괄 회원가입",
            description = "CSV 파일을 업로드하여 여러 사용자를 한번에 회원가입 처리합니다. " +
                    "중복된 이메일은 자동으로 건너뛰고, 성공/실패 결과를 상세히 제공합니다."
    )
    public ResponseEntity<ApiResponse<CsvUploadResultResponse>> uploadCsv(
           @Valid @ValidCsvFile @RequestParam("csvFile") MultipartFile csvFile
    ) {
        log.info("CSV 파일 기반 회원가입 요청 - 파일명: {}", csvFile.getOriginalFilename());

        // CSV 파일 처리 및 회원가입 수행
        CsvUploadResultResponse result = csvSignupService.processCsvSignup(csvFile);

        // 결과에 따른 응답 생성
        String responseMessage;
        HttpStatus httpStatus;

        if (result.getFailureCount() == 0){
            responseMessage = "모든 사용자가 성공적으로 가입";
            httpStatus = HttpStatus.OK;
        } else if (result.getSuccessCount() > 0){
            // 일부 성공, 일부 실패
            responseMessage = String.format("일부 사용자 가입 완료. (성공:%d명 실패:%d명)",
                    result.getSuccessCount(), result.getFailureCount());
            httpStatus = HttpStatus.OK;
        } else {
            responseMessage = "모든 사용자 가입이 실패함.";
            httpStatus = HttpStatus.BAD_REQUEST;
        }

        log.info("CSV 파일 처리 완료 - 총 {}개 행 중 성공: {}개, 실패: {}개",
                result.getTotalRows(), result.getSuccessCount(), result.getFailureCount());

        return ResponseEntity.status(httpStatus)
                .body(ApiResponse.success(responseMessage, result));
    }

    // 사용자 검색 (이름/이메일 기반)
    // @return 방 목록과 페이징 정보
    @Operation(summary = "사용자 검색", description = "이름 또는 이메일로 사용자를 검색합니다.")
    @GetMapping("/users/search")
    public ResponseEntity<ApiResponse<AdminUserSearchResponse>> searchUsers(
            @Parameter(description = "검색어 (이름 또는 이메일)") @Valid @RequestParam(required = false) String query,
            @Parameter(description = "검색 타입 (name/email)") @RequestParam(required = false) String type,
            @Parameter(description = "사용자 역할 (MENTOR/MENTEE/ALL)") @RequestParam String role,
            @Parameter(description = "페이지 번호 (1부터 시작)") @RequestParam int page,
            @Parameter(description = "페이지 크기") @RequestParam int size) {

        log.info("사용자 검색 요청: query={}, type={}, role={}, page={}, size={}",
                query, type, role, page, size);

        // 페이지 번호는 0부터 시작(사용자는 1부터 ㄱㄱ)
        int adjustedPage = Math.max(0, page - 1);

        // AdminService에서 Page<User> 반환받음
        Page<User> userPage = adminService.searchUsers(query, type, role, adjustedPage, size);

        // AdminUserSearchResponse로 변환
        AdminUserSearchResponse response = AdminUserSearchResponse.from(userPage);

        log.info("사용자 검색 완료: totalElements={}, totalPages={}, mentorCount={}, menteeCount={}",
                userPage.getTotalElements(),
                userPage.getTotalPages(),
                userPage.getContent().stream().mapToInt(u -> "MENTOR".equals(u.getRole()) ? 1 : 0).sum(),
                userPage.getContent().stream().mapToInt(u -> "MENTEE".equals(u.getRole()) ? 1 : 0).sum());

        return ResponseEntity.ok(ApiResponse.success("사용자 검색 성공.", response));
    }

    // 전체 방 목록 조회
    @Operation(summary = "전체 방 목록 조회", description = "모든 방의 목록을 조회합니다.")
    @GetMapping("/rooms")
    public ResponseEntity<ApiResponse<AdminRoomListResponse>> getAllrooms(
            @Parameter(description = "페이지 번호 (1부터 시작)") @RequestParam int page,
            @Parameter(description = "페이지 크기") @RequestParam int size,
            @Parameter(description = "방 상태 (active/expired/all)") @RequestParam String status) {  // status : 방 상태 (active/expired/all)

        log.info("전체 방 목록 조회 요청: page={}, size={}, status={}", page, size, status);

        // 페이지 번호를 0부터 시작하도록 조정
        int adjustedPage = Math.max(0, page - 1);

        AdminRoomListResponse response = adminService.getAllRooms(adjustedPage,size,status);

        log.info("전체 방 목록 조회 완료: totalElements={}, totalPages={}",
                response.getPagination().getTotal(), response.getPagination().getTotalPages());

        return ResponseEntity.ok(ApiResponse.success("방 목록 조회 완료", response));
    }

    /* 새 멘토링 방 생성
     * @param request 방 생성 요청 정보 (제목, 멘토ID, 멘티ID 목록, 만료일 등)
     * @return 생성된 방 정보 (멘토/멘티 상세 정보 포함) */
    @Operation(summary = "방 생성", description = "새로운 방을 생성합니다.")
    @PostMapping("/rooms")
    public ResponseEntity<ApiResponse<AdminRoomCreateResponse>> createRoom(
            @Valid @RequestBody AdminRoomCreateRequest request) {

        log.info("방 생성 요청: title={}, mentorId={}, menteeCount={}",
                request.getTitle(), request.getMentorId(), request.getMenteeids().size());

        AdminRoomCreateResponse response = adminService.createRoom(request);

        log.info("방 생성 완료: roomId={}, participantCount={}",
                response.getRoom().getId(), response.getRoom().getParticipantCount());

        return ResponseEntity.ok(ApiResponse.success("멘토링 방 생성 성공.",response));
    }

    // 방 삭제
    @Operation(summary = "방 삭제", description = "방을 삭제합니다.")
    @DeleteMapping("/rooms/{roomId}")
    public ResponseEntity<ApiResponse<Void>> deleteRoom(@Parameter(description = "방 ID") @PathVariable String roomId) {

        log.info("방 삭제 요청: roomId={}", roomId);

        adminService.deleteRoom(roomId);

        log.info("방 삭제 완료: roomId={}", roomId);

        return ResponseEntity.ok(ApiResponse.success("방 삭제 성공",null));
    }

    @Operation(
        summary = "방 수정",
        description = "방 정보 수정(만료일), 멘티 추가/삭제를 한 번에 처리합니다. " +
                     "최소 하나의 작업(만료일 수정, 멘티 추가, 멘티 삭제)이 포함되어야 합니다. " +
                     "멘티가 아닌 사용자 ID는 자동으로 필터링되며, 이미 방에 있는 멘티는 추가되지 않고, " +
                     "방에 없는 멘티는 삭제되지 않습니다."
    )
    @PutMapping("/rooms/{roomId}")
    public ResponseEntity<ApiResponse<AdminRoomManageResponse>> updateRoom(
            @Parameter(description = "방 ID") @PathVariable String roomId,
            @Valid @RequestBody AdminRoomManageRequest request) {

        AdminRoomManageResponse response = adminService.updateRoom(roomId, request);

        log.info("방 수정 완료: roomId={}, totalMembers={}, addedCount={}, removedCount={}",
                roomId, response.getRoom().getCurrentMembers().size(),
                response.getAddedMembers().size(), response.getRemovedMembers().size());

        return ResponseEntity.ok(ApiResponse.success("방 수정 성공", response));
    }

    @Operation(summary = "사용자 리스트 삭제", description = "관리자가 여러 사용자를 한번에 삭제합니다.")
    @DeleteMapping("/users")
    public ResponseEntity<ApiResponse<Void>> deleteUsers(@Valid @RequestBody AdminUserDeleteRequest request) {
        log.info("사용자 리스트 삭제 요청: userCount={}", request.getUserIds().size());
        adminService.deleteUsers(request.getUserIds());
        log.info("사용자 리스트 삭제 완료: userCount={}", request.getUserIds().size());
        return ResponseEntity.ok(ApiResponse.success("사용자 삭제 성공", null));
    }

    // 관리자용 사용자 프로필 수정
    @Operation(summary = "사용자 프로필 수정", description = "관리자가 특정 사용자의 프로필 정보를 수정합니다.")
    @PutMapping("/users/{userId}/profile")
    public ResponseEntity<ApiResponse<ProfileUpdateResponse>> updateUserProfile(
            @Parameter(description = "수정할 사용자 ID") @PathVariable String userId,
            @Valid @RequestBody ProfileUpdateRequest request) {

        log.info("관리자 프로필 수정 요청: targetUserId={}", userId);

        ProfileUpdateResponse response = adminService.updateUserProfile(userId, request);

        log.info("관리자 프로필 수정 성공: targetUserId={}", userId);

        return ResponseEntity.ok(
                ApiResponse.success("프로필 수정 성공", response)
        );
    }

}
