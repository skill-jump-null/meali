package com.example.meali.chat.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserInfo {
    private String id;
    private String name;
    private String profileImage;
    private String role;
}
