package com.example.meali.common.dto;

import com.example.meali.user.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

/**
 * 멤버 정보 공통 DTO
 * 다양한 API 응답에서 재사용 가능한 사용자 정보 표현
 */
@Getter
@Builder
@AllArgsConstructor
public class MemberInfo {
    private String userId;
    private String name;
    private String email;
    private String role;
    private String school;

    /**
     * User 엔티티로부터 MemberInfo 생성
     * 
     * @param user 사용자 엔티티
     * @return MemberInfo 객체
     */
    public static MemberInfo from(User user) {
        return MemberInfo.builder()
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .school(user.getSchool())
                .build();
    }
}