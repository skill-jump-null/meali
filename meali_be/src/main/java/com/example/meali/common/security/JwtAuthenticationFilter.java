package com.example.meali.common.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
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

/**
 * JWT 인증 필터
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) throws ServletException {
        String path = request.getRequestURI();

        // Swagger 관련 경로들은 JWT 필터링 제외
        return path.startsWith("/swagger-ui") ||
                path.startsWith("/v3/api-docs") ||
                path.equals("/swagger-ui.html") ||
                path.startsWith("/swagger-resources") ||
                path.startsWith("/webjars") ||
                path.equals("/favicon.ico") ||
                path.startsWith("/.well-known") ||
                path.startsWith("/test/");  // 기존 테스트 경로도 여기로 이동
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String requestURI = request.getRequestURI();
        log.debug("=== JWT Filter 시작 - URI: {} ===", requestURI);

//        // legacy - 삭제
//        String bearerToken = request.getHeader("Authorization");
//        log.debug("Authorization 헤더: {}", bearerToken != null ? "존재함" : "없음");

        String token = extractTokenFromCookie(request);
        log.debug("쿠키에서 토큰 추출: {}", token != null ? "성공" : "실패");


//        // legacy - 삭제
//        if (bearerToken != null && bearerToken.startsWith("Bearer "))
        if (token != null) {
//            String token = bearerToken.substring(7);
            log.debug("토큰 추출 완료 - 길이: {}", token.length());

            try {
                if (jwtTokenProvider.validateToken(token)) {
                    log.debug("토큰 검증 성공");

                    String userId = jwtTokenProvider.getUserIdFromToken(token);
                    String role = jwtTokenProvider.getRoleFromToken(token);

                    log.debug("토큰에서 추출된 정보 - userId: {}, role: {}", userId, role);

                    if (userId != null && role != null) {
                        // CustomUserDetails 객체 생성
                        CustomUserDetails userDetails = CustomUserDetails.builder()
                                .userId(userId)
                                .role(role)
                                .build();

                        log.debug("CustomUserDetails 생성 완료 - authorities: {}", userDetails.getAuthorities());

                        // SecurityContext에 CustomUserDetails 설정
                        UsernamePasswordAuthenticationToken authentication =
                                new UsernamePasswordAuthenticationToken(
                                        userDetails, // principal로 CustomUserDetails 설정
                                        null,
                                        userDetails.getAuthorities()
                                );

                        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                        SecurityContextHolder.getContext().setAuthentication(authentication);

                        log.debug("SecurityContext에 CustomUserDetails 설정 완료");
                    } else {
                        log.warn("토큰에서 userId 또는 role이 null입니다. userId: {}, role: {}", userId, role);
                        SecurityContextHolder.clearContext();
                    }
                } else {
                    log.warn("토큰 검증 실패");
                    SecurityContextHolder.clearContext();
                }
            } catch (Exception e) {
                log.error("JWT 토큰 처리 중 오류 발생: {}", e.getMessage());
                SecurityContextHolder.clearContext();
            }
        } else {
            log.debug("Bearer 토큰이 없음 - 익명 사용자로 처리");
        }

        log.debug("=== JWT Filter 완료 ===");
        filterChain.doFilter(request, response);
    }

    private String extractTokenFromCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
//        System.out.println("cookies: " + cookies);  // 쿠키 디버깅
        if (cookies != null) {
            for (Cookie cookie : cookies) {
//                System.out.println("cookie: " + cookie.getName());
                if ("accessToken".equals(cookie.getName())) {
                    log.debug("쿠키에서 토큰 추출");
                    return cookie.getValue();
                }
            }
        }
        return null;
    }
}