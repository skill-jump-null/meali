package com.example.meali.user.dto.request.admin;

import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDateTime;

// 관리자 방 정보 수정 요청 DTO
// [PATCH] /api/admin/rooms/{roomId}
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class AdminRoomUpdateRequest {
//    title 없앨예정
//    @Size(max = 200, message = "방 제목은 200자를 초과할 수 없습니다.")
//    private String title;

    private LocalDateTime expiredAt;
}
