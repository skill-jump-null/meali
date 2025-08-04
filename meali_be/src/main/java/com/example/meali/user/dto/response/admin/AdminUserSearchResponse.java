package com.example.meali.user.dto.response.admin;

import com.example.meali.user.entity.User;
import lombok.*;
import org.springframework.data.domain.Page;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 관리자 사용자 검색 응답 DTO
 * API 명세서: GET /api/admin/users/search
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class AdminUserSearchResponse {

    private List<UserInfo> users;
    private PaginationInfo pagination;

    /**
     * Page<User>로부터 AdminUserSearchResponse 생성
     * @param userPage 사용자 페이지 객체
     * @return AdminUserSearchResponse 객체
     */
    public static AdminUserSearchResponse from(Page<User> userPage) {
        List<UserInfo> users = userPage.getContent().stream()
                .map(UserInfo::from)
                .collect(Collectors.toList());

        PaginationInfo pagination = PaginationInfo.of(
                userPage.getNumber(),
                userPage.getSize(),
                userPage.getTotalElements()
        );

        return AdminUserSearchResponse.builder()
                .users(users)
                .pagination(pagination)
                .build();
    }

    /**
     * 사용자 정보 DTO
     * 검색 결과에 포함되는 사용자 상세 정보 (실제 User 엔티티 필드만 사용)
     */
    @Getter
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @AllArgsConstructor
    @Builder
    public static class UserInfo {
        private String id;
        private String email;
        private String name;
        private String profileImage;
        private String phoneNumber;
        private String school;
        private String grade;
        private LocalDate birth;
        private String sex;
        private String role;

        // 멘티인 경우 참조 ID들 (실제 Parent, Teacher 객체는 별도 조회 필요)
        private String parentId;
        private String teacherId;

        /**
         * User 엔티티로부터 UserInfo 생성
         * @param user 사용자 엔티티
         * @return UserInfo 객체
         */
        public static UserInfo from(User user) {
            return UserInfo.builder()
                    .id(user.getId())
                    .email(user.getEmail())
                    .name(user.getName())
                    .profileImage(user.getProfileImage())
                    .phoneNumber(user.getPhoneNumber())
                    .school(user.getSchool())
                    .grade(user.getGrade())
                    .birth(user.getBirth())
                    .sex(user.getSex())
                    .role(user.getRole())
                    .parentId(user.getParentId())
                    .teacherId(user.getTeacherId())
                    .build();
        }
    }

    /**
     * 페이징 정보 DTO
     * 기존 AdminRoomListResponse의 PaginationInfo와 동일한 구조
     */
    @Getter
    @NoArgsConstructor(access = AccessLevel.PROTECTED)
    @AllArgsConstructor
    @Builder
    public static class PaginationInfo {
        private int page;
        private int size;
        private long total;
        private int totalPages;

        /**
         * 페이징 정보 생성
         * @param page 현재 페이지 (0부터 시작)
         * @param size 페이지 크기
         * @param total 전체 데이터 수
         * @return PaginationInfo 객체
         */
        public static PaginationInfo of(int page, int size, long total) {
            return PaginationInfo.builder()
                    .page(page)
                    .size(size)
                    .total(total)
                    .totalPages((int) Math.ceil((double) total / size))
                    .build();
        }
    }
}