package com.example.meali.room.controller;

import com.example.meali.common.response.ApiResponse;
import com.example.meali.common.security.CustomUserDetails;
import com.example.meali.common.security.JwtTokenProvider;
import com.example.meali.room.dto.response.RoomInitResponse;
import com.example.meali.room.dto.response.RoomListResponse;
import com.example.meali.room.dto.response.RoomMemberResponseDto;
import com.example.meali.room.dto.response.RoomResponseDto;
import com.example.meali.room.service.RoomService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@Tag(name = "방 관리", description = "방 관련 API")
@SecurityRequirement(name = "Bearer Authentication")
@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;

    @Operation(summary = "방 초기화 데이터 조회", description = "방 입장 시 필요한 초기화 데이터를 조회합니다.")
    @GetMapping("/{roomId}/init")
    public ResponseEntity<ApiResponse<RoomInitResponse>> getRoomInitData(
            @Parameter(description = "방 ID") @PathVariable String roomId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        RoomInitResponse response = roomService.getRoomInitData(roomId, userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("방 초기화 데이터 조회 성공", response));
    }

    @Operation(summary = "내 방 목록 조회", description = "현재 사용자가 속한 방 목록을 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<RoomListResponse>>> getMyRooms(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        String userId = userDetails.getUserId();
        String role = userDetails.getRole();

        List<RoomListResponse> rooms = roomService.getRoomsForUser(userId, role);
        return ResponseEntity.ok(ApiResponse.success("방 목록 조회 성공",rooms));
    }

    @Operation(summary = "방 정보 조회", description = "특정 방의 상세 정보를 조회합니다.")
    @GetMapping("/{roomId}")
    public ResponseEntity<ApiResponse<RoomResponseDto>> getRoom(
            @Parameter(description = "방 ID") @PathVariable("roomId") String roomId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        RoomResponseDto room = roomService.getRoomByIdForUser(roomId, userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("방 정보 조회 성공", room));
    }

    @Operation(summary = "방 나가기", description = "현재 사용자가 방에서 나갑니다.")
    @PostMapping("/{roomId}/leave")
    public ResponseEntity<ApiResponse<Void>> leaveRoom(
            @Parameter(description = "방 ID") @PathVariable("roomId") String roomId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        roomService.leaveRoom(roomId, userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("방 나가기가 성공적으로 처리되었습니다.", null));
    }

    @Operation(summary = "방 멤버 목록 조회", description = "특정 방의 멤버 목록을 조회합니다.")
    @GetMapping("/{roomId}/members")
    public ResponseEntity<ApiResponse<List<RoomMemberResponseDto>>> getRoomMembers(
            @Parameter(description = "방 ID") @PathVariable("roomId") String roomId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        List<RoomMemberResponseDto> members = roomService.getRoomMembers(roomId, userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success("방 멤버 목록 조회 성공", members));
    }
}