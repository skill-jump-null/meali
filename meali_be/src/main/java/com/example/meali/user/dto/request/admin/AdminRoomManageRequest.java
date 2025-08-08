package com.example.meali.user.dto.request.admin;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Future;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 관리자 방 통합 관리 요청 DTO
 * 방 정보 수정(만료일), 멤버 추가/삭제를 한 번에 처리하는 요청
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "방 통합 관리 요청")
public class AdminRoomManageRequest {

    @Schema(description = "새로운 만료일 (수정하지 않으려면 null)", example = "2024-12-31T23:59:59")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Future(message = "만료일은 현재 시간보다 미래여야 합니다")
    private LocalDateTime expiredAt;

    @Schema(description = "추가할 멘티 사용자 ID 목록 (추가하지 않으려면 null 또는 빈 배열)", 
            example = "[\"user123\", \"user456\"]")
    private List<String> addMenteeIds;

    @Schema(description = "삭제할 멘티 사용자 ID 목록 (삭제하지 않으려면 null 또는 빈 배열)", 
            example = "[\"user789\", \"user101\"]")
    private List<String> removeMenteeIds;

    /**
     * 만료일 수정 작업이 포함되어 있는지 확인
     * 
     * @return 만료일 수정이 필요하면 true, 그렇지 않으면 false
     */
    public boolean hasExpiredAtUpdate() {
        return expiredAt != null;
    }

    /**
     * 멤버 추가 작업이 포함되어 있는지 확인
     * 
     * @return 멤버 추가가 필요하면 true, 그렇지 않으면 false
     */
    public boolean hasMemberAddition() {
        return addMenteeIds != null && !addMenteeIds.isEmpty();
    }

    /**
     * 추가할 멘티 ID 목록 반환
     * null safe한 방식으로 빈 리스트 또는 실제 ID 목록 반환
     * 
     * @return 추가할 멘티 ID 목록 (null이면 빈 리스트 반환)
     */
    public List<String> getAddMenteeIds() {
        return addMenteeIds != null ? addMenteeIds : List.of();
    }

    /**
     * 멤버 삭제 작업이 포함되어 있는지 확인
     * 
     * @return 멤버 삭제가 필요하면 true, 그렇지 않으면 false
     */
    public boolean hasMemberRemoval() {
        return removeMenteeIds != null && !removeMenteeIds.isEmpty();
    }

    /**
     * 삭제할 멘티 ID 목록 반환
     * null safe한 방식으로 빈 리스트 또는 실제 ID 목록 반환
     * 
     * @return 삭제할 멘티 ID 목록 (null이면 빈 리스트 반환)
     */
    public List<String> getRemoveMenteeIds() {
        return removeMenteeIds != null ? removeMenteeIds : List.of();
    }

    /**
     * 최소 하나의 작업(만료일 수정, 멤버 추가, 멤버 삭제)이 포함되어 있는지 확인
     * 
     * @return 하나 이상의 작업이 포함되어 있으면 true, 모든 작업이 비어있으면 false
     */
    public boolean hasAnyOperation() {
        return hasExpiredAtUpdate() || hasMemberAddition() || hasMemberRemoval();
    }
}