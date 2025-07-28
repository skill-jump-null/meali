package com.example.meali.mentor.service;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import com.example.meali.mentor.dto.response.MenteeListResponse;
import com.example.meali.mentor.dto.response.MenteeResponse;
import com.example.meali.room.dto.response.RoomMemberResponseDto;
import com.example.meali.room.entity.RoomMember;
import com.example.meali.room.repository.RoomMemberRepository;
import com.example.meali.room.repository.RoomRepository;
import com.example.meali.room.service.RoomService;
import com.example.meali.room.service.RoomValidator;
import com.example.meali.user.entity.Parent;
import com.example.meali.user.entity.User;
import com.example.meali.user.repository.ParentRepository;
import com.example.meali.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MentorService {

//    private final UserService userService;
    private final RoomService roomService;
    private final RoomValidator roomValidator;

    public MenteeListResponse getMenteeList(String roomId, String userId) {
        roomValidator.validateRoomMember(roomId, userId);
        validateMentor(userId);

        List<User> mentees = roomService.getRoomMembers(roomId).stream()
                .map(RoomMember::getUser)
                .filter(user -> "MENTEE".equals(user.getRole()))
                .toList();

        List<MenteeResponse> menteeResponses = mentees.stream()
                .map(MenteeResponse::from)
                .toList();

        return MenteeListResponse.from(menteeResponses);
    }

    private void validateMentor(String userId) {
//        User user = userService.getUser(userId);
//
//        if (!"MENTOR".equals(user.getRole())) {
//            throw new CustomException(ErrorCode.AUTH_002);
//        }
    }

}