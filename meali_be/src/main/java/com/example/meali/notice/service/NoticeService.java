package com.example.meali.notice.service;

import static com.example.meali.common.exception.ErrorCode.AUTH_002;
import static com.example.meali.common.exception.ErrorCode.NOTICE_002;
import static com.example.meali.common.exception.ErrorCode.ROOM_001;
import static com.example.meali.common.exception.ErrorCode.USER_001;

import com.example.meali.common.dto.PageRequestDto;
import com.example.meali.common.dto.PageResponse;
import com.example.meali.common.exception.CustomException;
import com.example.meali.notice.dto.request.NoticeRequestDto;
import com.example.meali.notice.dto.response.NoticeInfo;
import com.example.meali.notice.entity.Notice;
import com.example.meali.notice.repository.NoticeRepository;
import com.example.meali.room.entity.Room;
import com.example.meali.room.service.RoomService;
import com.example.meali.room.service.RoomValidator;
import com.example.meali.user.entity.User;
import com.example.meali.user.service.UserService;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Transactional
@Service
public class NoticeService {
    private final NoticeRepository repository;
    private final RoomValidator roomValidator;
    private final RoomService roomService;
    private final UserService userService;

    @Autowired
    public NoticeService(NoticeRepository repository, RoomValidator roomValidator, @Lazy RoomService roomService, UserService userService){
        this.repository = repository;
        this.roomValidator = roomValidator;
        this.roomService = roomService;
        this.userService = userService;
    }

    public NoticeInfo createNotice(String userId, String roomId, NoticeRequestDto dto) {
        // 권한 검증
        validateRoomMemberAndUser(roomId, userId);
        roomValidator.validateRoomMember(roomId, userId);
        Room room = roomService.getRoomById(roomId);
        User user = userService.getUserById(userId);

        Notice notice = Notice.builder()
                .room(room)
                .user(user)
                .title(dto.getTitle())
                .content(dto.getContent())
                .startDate(StringUtils.hasText(dto.getStartDate()) ? LocalDate.parse(dto.getStartDate()) : null)
                .endDate(StringUtils.hasText(dto.getEndDate()) ? LocalDate.parse(dto.getEndDate()) : null)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .file(dto.getFile())
                .build();

        Notice saved = repository.save(notice);
        return toResponseDto(saved);
    }

    public NoticeInfo updateNotice(String currentUserId, String roomId, String noticeId, NoticeRequestDto dto) {
        // 권한 검증
        validateRoomMemberAndUser(roomId, currentUserId);

        Notice notice = findNotice(roomId, noticeId);
        validateNoticeAuthor(notice, currentUserId);
        updateFields(notice, dto);

        return toResponseDto(repository.save(notice));
    }

    public void deleteNotice(String currentUserId, String roomId, String noticeId) {
        // 권한 검증
        validateRoomMemberAndUser(roomId, currentUserId);

        Notice notice = findNotice(roomId, noticeId);
        validateNoticeAuthor(notice, currentUserId);
        repository.delete(notice);
    }

    @Transactional(readOnly = true)
    public PageResponse<NoticeInfo> getNoticesByPage(String currentUserId, String roomId, PageRequestDto pageRequest) {
        // 권한 검증
        validateRoomMemberAndUser(roomId, currentUserId);

        // 페이징 처리 (최신순 정렬)
        Sort sort = Sort.by(Sort.Direction.DESC, "createdAt");
        Page<Notice> noticePage = repository.findByRoomId(roomId, pageRequest.toPageable(sort));

        // DTO 변환
        Page<NoticeInfo> noticeInfoPage = noticePage.map(this::toResponseDto);

        return PageResponse.from(noticeInfoPage);
    }

    @Transactional(readOnly = true)
    public List<NoticeInfo> getNotices(String roomId) {
        // 방 존재 확인 (RoomService 통해)
        roomService.validateRoomExists(roomId);

        return repository.findByRoomIdOrderByCreatedAtDesc(roomId)
                .orElseThrow(() -> new CustomException(ROOM_001))
                .stream()
                .map(this::toResponseDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public NoticeInfo getNotice(String currentUserId, String roomId, String noticeId) {
        // 권한 검증
        validateRoomMemberAndUser(roomId, currentUserId);

        Notice notice = findNotice(roomId, noticeId);
        return toResponseDto(notice);
    }

    private Notice findNotice(String roomId, String noticeId) {
        return repository.findByIdAndRoomId(noticeId, roomId)
                .orElseThrow(() -> new CustomException(NOTICE_002));
    }

    private void validateRoomMemberAndUser(String roomId, String currentUserId) {
        // 방 멤버 검증 (RoomService 통해)
        roomService.validateRoomMember(roomId, currentUserId);

        // 사용자 존재 확인 (UserService 통해)
        if (!userService.existsById(currentUserId)) {
            throw new CustomException(USER_001);
        }
    }

    private void validateNoticeAuthor(Notice notice, String currentUserId) {
        if (!notice.getUser().getId().equals(currentUserId)) {
            throw new CustomException(AUTH_002);
        }
    }

    private void updateFields(Notice notice, NoticeRequestDto dto) {
        Optional.ofNullable(dto.getTitle()).ifPresent(notice::setTitle);
        Optional.ofNullable(dto.getContent()).ifPresent(notice::setContent);
        Optional.ofNullable(dto.getStartDate()).map(LocalDate::parse).ifPresent(notice::setStartDate);
        Optional.ofNullable(dto.getEndDate()).map(LocalDate::parse).ifPresent(notice::setEndDate);
        Optional.ofNullable(dto.getFile()).ifPresent(notice::setFile);
    }

    private NoticeInfo toResponseDto(Notice notice) {
        return NoticeInfo.builder()
                .noticeId(notice.getId())
                .roomId(notice.getRoom().getId())
                .title(notice.getTitle())
                .content(notice.getContent())
                .startDate(toStringOrNull(notice.getStartDate()))
                .endDate(toStringOrNull(notice.getEndDate()))
                .file(notice.getFile())
                .createdAt(notice.getCreatedAt().toString())
                .updatedAt(notice.getUpdatedAt().toString())
                .userId(notice.getUser().getId())
                .build();
    }

    private String toStringOrNull(LocalDate date) {
        return date != null ? date.toString() : null;
    }
}