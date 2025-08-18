package com.example.meali.user.dto.request.admin;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

// 관리자용 사용자 삭제 요청 DTO
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "관리자용 사용자 삭제 요청")
public class AdminUserDeleteRequest {

    @NotEmpty(message = "삭제할 사용자 ID 목록은 필수입니다")
    @Schema(description = "삭제할 사용자 ID 목록", example = "[\"user1\", \"user2\", \"user3\"]")
    private List<String> userIds;
}