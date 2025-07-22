package com.example.meali.chat.service;

import com.example.meali.chat.dto.UserInfo;
import com.example.meali.chat.dto.request.SendChatMessageRequest;
import com.example.meali.chat.dto.response.SendChatMessageResponse;
import com.example.meali.chat.entity.ChattingMessage;
import com.example.meali.chat.repository.ChattingMessageRepository;
import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
@Transactional
public class ChatService {
    private final ChattingMessageRepository chattingMessageRepository;
//    private final UserService userService;
//    private final RoomService roomService;

    public SendChatMessageResponse sendMessage(String roomId, String userId, SendChatMessageRequest request) {
        validateMessageContent(request.getContent());

        validateRoomMember(roomId, userId);

        if (StringUtils.hasText(request.getOriginMessageId())) {
            validateOriginMessage(roomId, request.getOriginMessageId());
        }

        ChattingMessage message = ChattingMessage.builder()
                .roomId(roomId)
                .userId(userId)
                .content(request.getContent())
                .chattingId(request.getOriginMessageId())
                .build();

        ChattingMessage savedMessage = chattingMessageRepository.save(message);

        UserInfo userInfo = getUserInfo(userId);

        return SendChatMessageResponse.from(savedMessage, userInfo.getName(), userInfo.getProfileImage());
    }

    private void validateMessageContent(String content) {
        if (!StringUtils.hasText(content)) {
            throw new CustomException(ErrorCode.CHAT_002);
        }
    }

    private void validateRoomMember(String roomId, String userId) {
//        boolean roomExists = roomService.existsById(roomId);
//        boolean isMember = roomService.isMember(roomId, userId);
//
//        if (!roomExists) {
//            throw new CustomException(ErrorCode.ROOM_001);
//        }
//
//        if (!isMember) {
//            throw new CustomException(ErrorCode.ROOM_002);
//        }
    }

    private void validateOriginMessage(String roomId, String originMessageId) {

        if (!chattingMessageRepository.existsByIdAndRoomId(originMessageId, roomId)) {
            throw new CustomException(ErrorCode.CHAT_001);
        }
    }

    private UserInfo getUserInfo(String userId) {
//        User user = userService.getUser(userId);
//        if(user == null){
//            throw new CustomException(ErrorCode.) //존재하지 않는 유저입니다.
//        }
//        return UserInfo.builder()
//                .id(userId)
//                .name(user.getName())
//                .profileImage(user.getProfileImage())
//                .role(user.getRole())
//                .build();
        return UserInfo.builder()
                .id(userId)
                .name("임시사용자")
                .profileImage("https://example.com/profile.jpg")
                .role("STUDENT")
                .build();
    }
}
