package com.example.meali.room.dto.response;

import com.example.meali.notice.dto.response.NoticeResponseDto;
import com.example.meali.room.dto.RoomInfo;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomInitResponse {
    private RoomInfo roomInfo;
    private List<NoticeResponseDto> notices;
    private boolean hasNewChatMessage; // 간단한 불린 값으로 처리
    private List<RoomMemberResponseDto> members;
}