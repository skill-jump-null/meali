package com.example.meali.common.security;

import com.example.meali.common.exception.CustomException;
import com.example.meali.common.exception.ErrorCode;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String requestURI = request.getRequestURI();
        log.debug("=== JWT Filter 시작 - URI: {} ===", requestURI);

        // /test/ 경로는 JWT 검증 제외
        if (requestURI.startsWith("/test/")) {
            log.debug("테스트 경로 - JWT 검증 건너뛰기: {}", requestURI);
            filterChain.doFilter(request, response);
            return;
        }

        try {
            String bearerToken = request.getHeader("Authorization");
            log.debug("Authorization 헤더: {}", bearerToken != null ? "존재함" : "없음");

            if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
                String token = bearerToken.substring(7);
                log.debug("토큰 추출 완료 - 길이: {}", token.length());

                if (jwtTokenProvider.validateToken(token)) {
                    log.debug("토큰 검증 성공");

                    String userId = jwtTokenProvider.getUserIdFromToken(token);
                    String role = jwtTokenProvider.getRoleFromToken(token);

                    log.debug("토큰에서 추출된 정보 - userId: {}, role: {}", userId, role);

                    List<SimpleGrantedAuthority> authorities = List.of(new SimpleGrantedAuthority("ROLE_" + role));

                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(userId, null, authorities);
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    log.debug("SecurityContext에 인증 정보 설정 완료");
                } else {
                    log.warn("토큰 검증 실패");
                }
            } else {
                log.debug("Bearer 토큰이 없음");
            }
        } catch (Exception e) {
            log.error("JWT 필터에서 예외 발생: {}", e.getMessage(), e);
            SecurityContextHolder.clearContext();
        }

        log.debug("=== JWT Filter 완료 ===");
        filterChain.doFilter(request, response);
    }
}
