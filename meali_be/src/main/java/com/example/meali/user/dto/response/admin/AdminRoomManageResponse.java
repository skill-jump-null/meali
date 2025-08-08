package com.example.meali.user.dto.response.admin;

import com.example.meali.common.dto.MemberInfo;
import com.example.meali.common.dto.RoomInfo;
import com.example.meali.room.entity.Room;
import com.example.meali.user.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 관리자 방 통합 관리 응답 DTO
 * 방 정보 수정, 멤버 추가/삭제 결과를 포함
 */
@Getter
@Builder
@AllArgsConstructor
public class AdminRoomManageResponse {

    private String message;
    private RoomInfo room;
    private List<MemberInfo> addedMembers;
    private List<MemberInfo> removedMembers;

    /**
     * 방 통합 관리 응답 생성 static factory 메서드
     * 
     * @param room 업데이트된 방 정보
     * @param currentMembers 현재 방 멤버 목록
     * @param addedMembers 추가된 멤버 목록
     * @param removedMembers 삭제된 멤버 목록
     * @return 방 관리 응답 객체
     */
    public static AdminRoomManageResponse of(Room room, List<User> currentMembers, 
                                            List<User> addedMembers, List<User> removedMembers) {
        
        // 처리 결과 메시지 생성
        String message = generateResultMessage(addedMembers.size(), removedMembers.size());
        
        return AdminRoomManageResponse.builder()
                .message(message)
                .room(RoomInfo.from(room, currentMembers))
                .addedMembers(addedMembers.stream()
                        .map(MemberInfo::from)
                        .collect(Collectors.toList()))
                .removedMembers(removedMembers.stream()
                        .map(MemberInfo::from)
                        .collect(Collectors.toList()))
                .build();
    }

    /**
     * 처리 결과에 따른 메시지 생성
     * 
     * @param addedCount 추가된 멤버 수
     * @param removedCount 삭제된 멤버 수
     * @return 결과 메시지
     */
    private static String generateResultMessage(int addedCount, int removedCount) {
        if (addedCount > 0 && removedCount > 0) {
            return String.format("방 관리 완료 - 멤버 %d명 추가, %d명 삭제", addedCount, removedCount);
        } else if (addedCount > 0) {
            return String.format("방 관리 완료 - 멤버 %d명 추가", addedCount);
        } else if (removedCount > 0) {
            return String.format("방 관리 완료 - 멤버 %d명 삭제", removedCount);
        } else {
            return "방 정보 수정 완료";
        }
    }
}