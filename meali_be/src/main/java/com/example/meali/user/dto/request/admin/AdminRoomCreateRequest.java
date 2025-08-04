package com.example.meali.user.dto.request.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

// 관리자 방 생성 요청 DTO
// [POST] /api/admin/rooms
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class AdminRoomCreateRequest {

    @NotBlank(message = "방 제목은 필수입니다.")
    @Size(max = 200, message = "방 제목은 200자를 초과할 수 없습니다.")
    private String title;

    @NotBlank(message = "멘토 ID는 필수입니다.")
    private String mentorId;

    @NotEmpty(message = "멘티 ID 목록은 필수입니다.")
    private List<String> menteeids;
    private LocalDateTime expiredAt;
    private LocalDateTime createdAt;

}
