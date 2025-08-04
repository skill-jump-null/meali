package com.example.meali.user.dto.request.admin;

import jakarta.validation.constraints.NotEmpty;
import lombok.*;

import java.util.List;

// 관리자 방 멤버 추가 요청 DTO
// [POST] /api/admin/rooms/{roomId}/members
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class AdminRoomMemberRequest {
    @NotEmpty(message = "사용자 ID 목록은 필수입니다.")
    private List<String> userIds;
}
