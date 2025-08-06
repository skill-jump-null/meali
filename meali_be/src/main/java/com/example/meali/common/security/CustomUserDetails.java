package com.example.meali.common.security;

import lombok.Builder;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;

@Getter
@Builder
public class CustomUserDetails implements UserDetails {

    private final String userId;
    private final String role;

    @Override
    public String getUsername() {
        return userId;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return Collections.singletonList(
                new SimpleGrantedAuthority("ROLE_" + role)
        );
    }

    /**
     * JWT 토큰 기반 인증에서는 패스워드를 사용하지 않음
     */
    @Override
    public String getPassword() {
        return null;
    }

    /**
     * 계정 만료 여부 (JWT에서는 토큰 만료로 관리)
     */
    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    /**
     * 계정 잠금 여부
     */
    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    /**
     * 자격 증명 만료 여부
     */
    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    /**
     * 계정 활성화 여부
     */
    @Override
    public boolean isEnabled() {
        return true;
    }

    public boolean hasRole(String role) {
        return this.role.equals(role);
    }

    public boolean isMentor() {
        return "MENTOR".equals(role);
    }

    public boolean isMentee() {
        return "MENTEE".equals(role);
    }

    public boolean isAdmin() {
        return "ADMIN".equals(role);
    }
}