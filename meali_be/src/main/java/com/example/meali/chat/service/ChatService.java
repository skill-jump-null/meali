package com.example.meali.chat.service;

import com.example.meali.chat.dto.UserInfo;
import com.example.meali.chat.dto.request.SendChatMessageRequest;
import com.example.meali.chat.dto.response.*;
import com.example.meali.chat.entity.ChatReadStatus;
import com.example.meali.chat.entity.ChattingMessage;
import com.example.meali.chat.handler.ChatWebSocketHandler;
import com.example.meali.chat.repository.ChatReadStatusRepository;
import com.example.meali.chat.repository.ChattingMessageRepository;
import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.room.service.RoomValidator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
@Slf4j
public class ChatService {
    private final ChattingMessageRepository chattingMessageRepository;
    private final ChatReadStatusRepository chatReadStatusRepository;
    private final RoomValidator roomValidator;
//    private final UserService userService;
    @Lazy
    private ChatWebSocketHandler chatWebSocketHandler; // 순환 참조 방지를 위해 @Lazy 주입 필요

    @Autowired
    public void setChatWebSocketHandler(@Lazy ChatWebSocketHandler chatWebSocketHandler) {
        this.chatWebSocketHandler = chatWebSocketHandler;
    }

    public ChatMessageResponse sendMessage(String roomId, String userId, SendChatMessageRequest request) {
        validateMessageContent(request.getContent());
        log.info("roomId: {} | userId: {}", roomId, userId);
        roomValidator.validateRoomMember(roomId, userId);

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
        ChatMessageResponse response = ChatMessageResponse.from(savedMessage, userInfo.getName(), userInfo.getProfileImage());

        // WebSocket 브로드캐스팅 추가
        if (chatWebSocketHandler != null) {
            chatWebSocketHandler.broadcastChatMessage(roomId, response, userId);
        }

        return response;
    }

    @Transactional(readOnly = true)
    public ChatListResponse getChatList(String roomId, String userId, String before, String after, Integer limit) {
        validateLimit(limit);
        roomValidator.validateRoomMember(roomId, userId);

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

        List<ChatMessageResponse> messageResponses = messages.stream()
                .map(message -> {
                    UserInfo userInfo = getUserInfo(message.getUserId());
                    return ChatMessageResponse.from(message, userInfo.getName(), userInfo.getProfileImage());
                })
                .toList();

        return ChatListResponse.of(messageResponses, hasMore, cursor);
    }

    @Transactional(readOnly = true)
    public ChatSearchResponse searchChatsByKeyword(String roomId, String userId, String keyword,
                                                   String filterUserId, Integer page, Integer size) {
        validateKeyword(keyword);
        validatePageAndSize(page, size);
        roomValidator.validateRoomMember(roomId, userId);

        int pageNumber = page != null ? page - 1 : 0; // 0-based indexing
        int pageSize = size != null ? size : 20;

        Pageable pageable = PageRequest.of(pageNumber, pageSize);

        Page<ChattingMessage> messagePage = chattingMessageRepository.searchByKeyword(
                roomId, keyword, filterUserId, pageable);

        List<ChatMessageResponse> messageResponses = messagePage.getContent().stream()
                .map(message -> {
                    UserInfo userInfo = getUserInfo(message.getUserId());
                    return ChatMessageResponse.from(message, userInfo.getName(), userInfo.getProfileImage());
                })
                .toList();

        // PaginationInfo 생성
        PaginationInfo paginationInfo = PaginationInfo.of(
                page != null ? page : 1,
                messagePage.getTotalPages(),
                messagePage.getTotalElements(),
                pageSize
        );

        // SearchInfo 생성
        SearchInfo searchInfo = SearchInfo.of(keyword, messagePage.getTotalElements());

        return ChatSearchResponse.of(messageResponses, paginationInfo, searchInfo);
    }

    @Transactional(readOnly = true)
    public ChatDateResponse searchChatsByDate(String roomId, String userId, String dateString,
                                           String direction, Integer limit) {
        roomValidator.validateRoomMember(roomId, userId);
        LocalDate date = validateAndParseDate(dateString);
        validateDateLimit(limit);

        int pageSize = limit != null ? limit : 50;
        Pageable pageable = PageRequest.of(0, pageSize);

        LocalDateTime startDateTime = date.atStartOfDay();
        LocalDateTime endDateTime = date.atTime(23, 59, 59);

        List<ChattingMessage> messages = getMessagesByDirection(roomId, direction, startDateTime, endDateTime, pageable);

        // 메시지 변환
        List<ChatMessageResponse> messageResponses = messages.stream()
                .map(message -> {
                    UserInfo userInfo = getUserInfo(message.getUserId());
                    return ChatMessageResponse.from(message, userInfo.getName(), userInfo.getProfileImage());
                })
                .toList();

        // Navigation 정보
        boolean hasEarlierMessages = chattingMessageRepository.existsByRoomIdAndCreatedAtBefore(roomId, startDateTime);
        boolean hasLaterMessages = chattingMessageRepository.existsByRoomIdAndCreatedAtAfter(roomId, endDateTime);

        String firstMessageId = messages.isEmpty() ? null : messages.getFirst().getId();
        String lastMessageId = messages.isEmpty() ? null : messages.getLast().getId();

        NavigationInfo navigationInfo = NavigationInfo.of(hasEarlierMessages, hasLaterMessages, firstMessageId, lastMessageId);

        // Date 정보
        int messageCount = chattingMessageRepository.countByRoomIdAndDateBetween(roomId, startDateTime, endDateTime);
        DateInfo dateInfo = DateInfo.of(date, messageCount);

        return ChatDateResponse.of(dateString, messageResponses, navigationInfo, dateInfo);
    }

    public ChatReadUpdateResponse updateLastReadTime(String roomId, String userId){
        roomValidator.validateRoomMember(roomId, userId);

        ChatReadStatus chatReadStatus = chatReadStatusRepository.findByRoomIdAndUserId(roomId, userId)
                .orElseThrow(() -> new CustomException(ErrorCode.SERVER_001));
        chatReadStatus.updateLastReadTime();

        return ChatReadUpdateResponse.from(chatReadStatus);
    }

    public boolean hasNewMessages(String roomId, String userId) {
        ChatReadStatus readStatus = chatReadStatusRepository
                .findByRoomIdAndUserId(roomId, userId)
                .orElse(null);

        if (readStatus == null) {
            // 처음 입장하는 경우 - 메시지가 있는지만 확인
            return chattingMessageRepository.existsByRoomId(roomId);
        }

        return chattingMessageRepository
                .existsByRoomIdAndCreatedAtAfter(roomId, readStatus.getLastReadTime());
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

    private List<ChattingMessage> getMessagesByDirection(String roomId, String direction,
                                                         LocalDateTime startDateTime, LocalDateTime endDateTime,
                                                         Pageable pageable) {
        if ("before".equals(direction)) {
            return chattingMessageRepository.findByRoomIdAndCreatedAtBefore(roomId, startDateTime, pageable);
        } else if ("after".equals(direction)) {
            List<ChattingMessage> messages = chattingMessageRepository.findByRoomIdAndCreatedAtAfter(roomId, endDateTime, pageable);
            Collections.reverse(messages); // 최신순으로 정렬
            return messages;
        } else {
            return chattingMessageRepository.findByRoomIdAndDateBetween(roomId, startDateTime, endDateTime, pageable);
        }
    }

    private void validateMessageContent(String content) {
        if (!StringUtils.hasText(content)) {
            throw new CustomException(ErrorCode.CHAT_002);
        }
    }

    private void validateOriginMessage(String roomId, String originMessageId) {

        if (!chattingMessageRepository.existsByIdAndRoomId(originMessageId, roomId)) {
            throw new CustomException(ErrorCode.CHAT_001);
        }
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

    private void validateKeyword(String keyword) {
        if (!StringUtils.hasText(keyword) || keyword.trim().length() < 2) {
            throw new CustomException(ErrorCode.CHAT_004);
        }
    }

    private void validatePageAndSize(Integer page, Integer size) {
        if (page != null && page < 1) {
            throw new CustomException(ErrorCode.CHAT_007); // 페이지는 1 이상이어야 함
        }
        if (size != null && (size < 1 || size > 50)) {
            throw new CustomException(ErrorCode.CHAT_007); // 사이즈는 1-50 사이
        }
    }

    private LocalDate validateAndParseDate(String dateString) {
        try {
            LocalDate date = LocalDate.parse(dateString, DateTimeFormatter.ISO_LOCAL_DATE);

            if (date.isAfter(LocalDate.now())) {
                throw new CustomException(ErrorCode.CHAT_006);
            }

            return date;
        } catch (DateTimeParseException e) {
            throw new CustomException(ErrorCode.CHAT_005);
        }
    }

    private void validateDateLimit(Integer limit) {
        if (limit != null && (limit < 1 || limit > 100)) {
            throw new CustomException(ErrorCode.CHAT_007);
        }
    }
}
