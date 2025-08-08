package com.example.meali.chat.service;

import com.example.meali.chat.dto.UserInfo;
import com.example.meali.chat.dto.request.SendChatMessageRequest;
import com.example.meali.chat.dto.response.*;
import com.example.meali.chat.entity.ChatReadStatus;
import com.example.meali.chat.entity.ChattingMessage;
import com.example.meali.chat.repository.ChatReadStatusRepository;
import com.example.meali.chat.repository.ChattingMessageRepository;
import com.example.meali.common.dto.PageRequestDto;
import com.example.meali.common.dto.PaginationInfo;
import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.room.service.RoomValidator;
import com.example.meali.user.entity.User;
import com.example.meali.user.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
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
    private final UserService userService;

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
                .chattingId(StringUtils.hasText(request.getOriginMessageId()) ? request.getOriginMessageId() : null)
                .build();

        ChattingMessage savedMessage = chattingMessageRepository.save(message);

        UserInfo userInfo = getUserInfo(userId);
        String originMessageContent = null;
        if(StringUtils.hasText(message.getChattingId())) {
            ChattingMessage originMessage = chattingMessageRepository.findById(message.getChattingId())
                    .orElseThrow(() -> new CustomException(ErrorCode.CHAT_001));
            originMessageContent = originMessage.getContent();
        }

        return ChatMessageResponse.from(savedMessage, userInfo.getName(), userInfo.getProfileImage(), originMessageContent);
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
                    String originMessageContent = null;
                    if(StringUtils.hasText(message.getChattingId())) {
                        ChattingMessage originMessage = chattingMessageRepository.findById(message.getChattingId())
                                .orElseThrow(() -> new CustomException(ErrorCode.CHAT_001));
                        originMessageContent = originMessage.getContent();
                    }
                    return ChatMessageResponse.from(message, userInfo.getName(), userInfo.getProfileImage(), originMessageContent);
                })
                .toList();

        return ChatListResponse.of(messageResponses, hasMore, cursor);
    }

    @Transactional(readOnly = true)
    public ChatSearchResponse searchChatsByKeyword(String roomId, String userId, String keyword,
                                                   String filterUserId, PageRequestDto pageRequest) {
        validateKeyword(keyword);
        roomValidator.validateRoomMember(roomId, userId);

        // PageRequestDto를 Pageable로 변환 (최신순 정렬)
        Sort sort = Sort.by(Sort.Direction.DESC, "createdAt");
        Pageable pageable = pageRequest.toPageable(sort);

        Page<ChattingMessage> messagePage = chattingMessageRepository.searchByKeyword(
                roomId, keyword, filterUserId, pageable);

        List<ChatMessageResponse> messageResponses = messagePage.getContent().stream()
                .map(message -> {
                    UserInfo userInfo = getUserInfo(message.getUserId());
                    String originMessageContent = null;
                    if(StringUtils.hasText(message.getChattingId())) {
                        ChattingMessage originMessage = chattingMessageRepository.findById(message.getChattingId())
                                .orElseThrow(() -> new CustomException(ErrorCode.CHAT_001));
                        originMessageContent = originMessage.getContent();
                    }
                    return ChatMessageResponse.from(message, userInfo.getName(), userInfo.getProfileImage(), originMessageContent);
                })
                .toList();

        // PaginationInfo 생성 (1-based 페이지)
        PaginationInfo paginationInfo = PaginationInfo.of(
                messagePage.getNumber() + 1, // 0-based를 1-based로 변환
                messagePage.getTotalPages(),
                messagePage.getTotalElements(),
                messagePage.getSize()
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
                    String originMessageContent = null;
                    if(StringUtils.hasText(message.getChattingId())) {
                        ChattingMessage originMessage = chattingMessageRepository.findById(message.getChattingId())
                                .orElseThrow(() -> new CustomException(ErrorCode.CHAT_001));
                        originMessageContent = originMessage.getContent();
                    }
                    return ChatMessageResponse.from(message, userInfo.getName(), userInfo.getProfileImage(), originMessageContent);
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
        User user = userService.getUserById(userId);

        return UserInfo.builder()
                .id(userId)
                .name(user.getName())
                .profileImage(user.getProfileImage())
                .role(user.getRole())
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
