package com.example.meali.user.dto.request.profile;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class AccountDeleteRequest {

    @NotBlank(message = "비밀번호는 필수입니다.")
    private String password;
}