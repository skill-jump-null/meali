package com.example.meali.chat.service;

import com.example.meali.chat.dto.UserInfo;
import com.example.meali.chat.dto.request.SendChatMessageRequest;
import com.example.meali.chat.dto.response.ChatListResponse;
import com.example.meali.chat.dto.response.ChatMessageResponse;
import com.example.meali.chat.entity.ChattingMessage;
import com.example.meali.chat.repository.ChattingMessageRepository;
import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ChatService {
    private final ChattingMessageRepository chattingMessageRepository;
//    private final UserService userService;
//    private final RoomService roomService;

    public ChatMessageResponse sendMessage(String roomId, String userId, SendChatMessageRequest request) {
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

        return ChatMessageResponse.from(savedMessage, userInfo.getName(), userInfo.getProfileImage());
    }

    public ChatListResponse getChatList(String roomId, String userId, String before, String after, Integer limit) {
        validateLimit(limit);
        validateRoomMember(roomId, userId);

        int pageSize = limit != null ? limit : 50;
        Pageable pageable = PageRequest.of(0, pageSize);

        List<ChattingMessage> messages;
        boolean hasMore;
        String cursor = null;

        if (StringUtils.hasText(before)) {
            // before 커서 기반 조회 (과거 메시지)
            validateCursor(roomId, before);
            messages = chattingMessageRepository.findByRoomIdAndIdLessThanOrderByCreatedAtDesc(roomId, before, pageable);
            hasMore = !messages.isEmpty() && messages.size() == pageSize &&
                    chattingMessageRepository.existsByRoomIdAndIdLessThan(roomId, messages.getLast().getId());
            if (!messages.isEmpty()) {
                cursor = messages.getLast().getId();
            }

        } else if (StringUtils.hasText(after)) {
            // after 커서 기반 조회 (새 메시지)
            validateCursor(roomId, after);
            messages = chattingMessageRepository.findByRoomIdAndIdGreaterThanOrderByCreatedAtAsc(roomId, after, pageable);
            // 시간순으로 역정렬 (최신이 위로)
            Collections.reverse(messages);
            hasMore = !messages.isEmpty() && messages.size() == pageSize &&
                    chattingMessageRepository.existsByRoomIdAndIdGreaterThan(roomId, messages.getFirst().getId());
            if (!messages.isEmpty()) {
                cursor = messages.getLast().getId();
            }

        } else {
            // 최신 메시지 조회
            messages = chattingMessageRepository.findByRoomIdOrderByCreatedAtDesc(roomId, pageable);
            hasMore = messages.size() == pageSize;
            if (!messages.isEmpty()) {
                cursor = messages.getLast().getId();
            }
        }

        // ChattingMessage -> ChatMessageDto 변환
        List<ChatMessageResponse> messageResponses = messages.stream()
                .map(message -> {
                    UserInfo userInfo = getUserInfo(message.getUserId());
                    return ChatMessageResponse.from(message, userInfo.getName(), userInfo.getProfileImage());
                })
                .collect(Collectors.toList());

        return ChatListResponse.of(messageResponses, hasMore, cursor);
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

    private void validateLimit(Integer limit) {
        if (limit != null && (limit < 1 || limit > 100)) {
            throw new CustomException(ErrorCode.CHAT_007); // 적절한 에러 코드 필요
        }
    }

    private void validateCursor(String roomId, String cursor) {
        if (StringUtils.hasText(cursor) && !chattingMessageRepository.existsByIdAndRoomId(cursor, roomId)) {
            throw new CustomException(ErrorCode.CHAT_008);
        }
    }
}
