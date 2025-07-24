package com.example.meali.common.security;

import com.example.meali.common.response.ApiResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * JWT 인증 실패 시 처리하는 Entry Point
 * 인증되지 않은 사용자가 보호된 리소스에 접근할 때 호출됨
 */
@Slf4j
@Component
public class JwtAuthenticationEntryPoint implements AuthenticationEntryPoint {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public void commence(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException authException) throws IOException, ServletException {

        log.warn("인증되지 않은 접근 시도: {} {}", request.getMethod(), request.getRequestURI());
        log.warn("인증 예외: {}", authException.getMessage());

        // 응답 설정
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        // 에러 응답 생성
        ApiResponse<Object> errorResponse = ApiResponse.fail("AUTH_001", "인증이 필요합니다.");

        // JSON으로 응답
        response.getWriter().write(objectMapper.writeValueAsString(errorResponse));
    }
}