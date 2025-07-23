package com.example.meali.notice.service;


import com.example.meali.common.exception.CustomException;
import com.example.meali.notice.dto.request.NoticeRequestDto;
import com.example.meali.notice.dto.response.NoticeResponseDto;
import com.example.meali.notice.entity.Notice;
import com.example.meali.notice.repository.NoticeRepository;
import com.example.meali.room.entity.Room;
import com.example.meali.room.repository.RoomRepository;
import com.example.meali.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static com.example.meali.common.exception.ErrorCode.*;

@Service
@RequiredArgsConstructor
public class NoticeService {
    //TODO:  UserRepository 주입 필요 ->  user이 있는지를 판단해서 예외를 반환해야함.
    private final NoticeRepository repository;
    private final RoomRepository roomRepository;
//    private final UserRepository userRepository;


    public NoticeResponseDto createNotice(String roomId, String userId, NoticeRequestDto dto) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new CustomException(ROOM_001));

//        User user = userRepository.findById(userId)
//                .orElseThrow(() -> new CustomException(USER_001));
        User user = new User(
                "USER-001",
                "mentor1@example.com",
                "password",
                "멘토1", null, // birth
                null, // sex
                null, // phoneNumber
                null, // school
                null, // grade
                "MENTOR"
        );
        Notice notice = Notice.builder()
                .room(room)
                .user(user)
                .title(dto.getTitle())
                .content(dto.getContent())
                .startDate(dto.getStartDate() != null ? LocalDate.parse(dto.getStartDate()) : null)
                .endDate(dto.getEndDate() != null ? LocalDate.parse(dto.getEndDate()) : null)
                .file(dto.getFile())
                .build();

        Notice saved = repository.save(notice);

        return NoticeResponseDto.builder()
                .noticeId(saved.getId())
                .roomId(room.getId())
                .title(saved.getTitle())
                .content(saved.getContent())
                .startDate(saved.getStartDate() != null ? saved.getStartDate().toString() : null)
                .endDate(saved.getEndDate() != null ? saved.getEndDate().toString() : null)
                .file(saved.getFile())
                .createdAt(saved.getCreatedAt().toString())
                .updatedAt(saved.getUpdatedAt().toString())
                .userId(user.getId())
                .build();
    }
    public NoticeResponseDto updateNotice(String roomId, String noticeId, String userId, NoticeRequestDto dto) {
        Notice notice = findNotice(roomId, noticeId);
        validateUserPermission(notice, userId);
        updateFields(notice, dto);

        return toResponseDto(repository.save(notice));
    }


    public void deleteNotice(String roomId, String noticeId, String userId) {
        Notice notice = findNotice(roomId, noticeId);
        validateUserPermission(notice, userId);
        repository.delete(notice);
    }
    public List<NoticeResponseDto> getNotices(String id) {

        return repository.findByRoomIdOrderByCreatedAtDesc(id).orElseThrow(() -> new CustomException(ROOM_001))
                .stream()
                .map(notice -> NoticeResponseDto.builder()
                        .noticeId(notice.getId())
                        .roomId(notice.getRoom().getId())
                        .title(notice.getTitle())
                        .startDate(notice.getStartDate().toString())
                        .endDate(notice.getEndDate().toString())
                        .userId(notice.getUser().getId())
                        .build())
                .toList();

    }
    public NoticeResponseDto getNotice(String roomId,String noticeId) {
        Notice notice = repository.findByIdAndRoomId(noticeId, roomId).orElseThrow(() -> new CustomException(NOTICE_002));
        return NoticeResponseDto.builder()
                .noticeId(notice.getId())
                .roomId(notice.getRoom().getId())
                .title(notice.getTitle())
                .content(notice.getContent())
                .startDate(notice.getStartDate().toString())
                .endDate(notice.getEndDate().toString())
                .file(notice.getFile())
                .createdAt(notice.getCreatedAt().toString())
                .updatedAt(notice.getUpdatedAt().toString())
                .userId(notice.getUser().getId())
                .build();
    }
    private Notice findNotice(String roomId, String noticeId) {
        return repository.findByIdAndRoomId(noticeId, roomId)
                .orElseThrow(() -> new CustomException(NOTICE_002));
    }

    private void validateUserPermission(Notice notice, String userId) {

        if (!notice.getUser().getId().equals(userId)) {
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

    private NoticeResponseDto toResponseDto(Notice notice) {
        return NoticeResponseDto.builder()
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