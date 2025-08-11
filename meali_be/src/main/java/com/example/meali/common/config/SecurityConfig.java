package com.example.meali.common.config;

import com.example.meali.common.security.JwtAuthenticationEntryPoint;
import com.example.meali.common.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

/**
 * Spring Security 설정 클래스
 * JWT 기반 인증 및 권한 관리
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
//        configuration.setAllowedOriginPatterns(Arrays.asList("*"));  //  "*"와 allowCredentials(true) 충돌남
        configuration.setAllowedOrigins(Arrays.asList(  // 명시적인 도메인 설정
                "http://localhost:5173",           // 개발환경 프론트엔드
                "http://localhost:3000",           // React 기본 포트
                "http://localhost:5080",
                "http://i13a407.p.ssafy.io:3000",  // 프론트엔드가 3000포트로 배포되는 경우
                "https://i13a407.p.ssafy.io"       // HTTPS로 배포되는 경우 (포트 없음)
        ));
        configuration.setAllowedMethods(Arrays.asList(
                "GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"
        ));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setExposedHeaders(Arrays.asList(
                "Authorization", "Content-Type", "X-Requested-With"
        ));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(exception ->
                        exception.authenticationEntryPoint(jwtAuthenticationEntryPoint))
                .authorizeHttpRequests(auth -> auth

                        .requestMatchers(
                        "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**",
                                "/v3/api-docs",
                                "/swagger-resources/**",
                                "/webjars/**",
                                "/favicon.ico",
                                "/.well-known/**"  // 크롬 개발자 도구 관련
                        ).permitAll()

                        // === 1. 인증 불필요 (All 권한) ===
                        .requestMatchers(
                                "/api/auth/signin",              // 로그인
                                "/api/auth/signup",              // 회원가입
                                "/api/auth/refresh-access"      // 토큰 갱신
                        ).permitAll()
                        .requestMatchers("/test/**").permitAll()
                        .requestMatchers("/error").permitAll()
                        .requestMatchers("/actuator/**").permitAll()
                        .requestMatchers("/uploads/**").permitAll()  // 업로드된 파일 접근 허용

                        // === 2. 관리자 전용 (관리자 권한) ===
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")

                        // === 3. 멘토 전용 API들 ===

                        // 공지사항 관리 (멘토만)
                        .requestMatchers(HttpMethod.POST, "/api/rooms/*/notices").hasRole("MENTOR")
                        .requestMatchers(HttpMethod.PUT, "/api/rooms/*/notices/*").hasRole("MENTOR")
                        .requestMatchers(HttpMethod.DELETE, "/api/rooms/*/notices/*").hasRole("MENTOR")

                        // AI 문제 관리 (멘토만)
                        .requestMatchers(HttpMethod.POST, "/api/rooms/*/problems").hasRole("MENTOR")
                        .requestMatchers(HttpMethod.DELETE, "/api/rooms/*/problems/*").hasRole("MENTOR")
                        .requestMatchers(HttpMethod.PUT, "/api/rooms/*/problems/*/solution").hasRole("MENTOR")
                        .requestMatchers(HttpMethod.PUT, "/api/rooms/*/problems/*/solution/visibility").hasRole("MENTOR")

                        // 멘티 관리 (멘토만)
                        .requestMatchers("/api/rooms/*/mentees").hasRole("MENTOR")
                        .requestMatchers("/api/rooms/*/mentees/*").hasRole("MENTOR")

                        // 학습 계획 관리 (멘토만)
                        .requestMatchers("/api/rooms/*/plans").hasRole("MENTOR")
                        .requestMatchers("/api/rooms/*/plans/*").hasRole("MENTOR")
                        .requestMatchers("/api/rooms/*/plans/*/check").hasRole("MENTOR")

                        // 화상회의 멘토 전용 기능
                        .requestMatchers(HttpMethod.PUT, "/api/rooms/*/meeting/members/*/audio").hasRole("MENTOR")

                        // === 4. 인증된 사용자 전용 (Authorized 권한) ===

                        // 인증 관련
                        .requestMatchers("/api/auth/signout").authenticated()

                        // 사용자 프로필 관리
                        .requestMatchers("/api/users/**").authenticated()

                        // 방 관련 조회/참여 기능
                        .requestMatchers(HttpMethod.GET, "/api/rooms").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/rooms/*").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/rooms/*/leave").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/rooms/*/members").authenticated()

                        // 공지사항 조회
                        .requestMatchers(HttpMethod.GET, "/api/rooms/*/notices").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/rooms/*/notices/*").authenticated()

                        // 채팅 기능
                        .requestMatchers("/api/rooms/*/chats").authenticated()
                        .requestMatchers("/api/rooms/*/chats/*").authenticated()
                        .requestMatchers("/api/rooms/*/chats/search").authenticated()
                        .requestMatchers("/api/rooms/*/chats/date/*").authenticated()

                        // AI 문제 조회
                        .requestMatchers(HttpMethod.GET, "/api/rooms/*/problems").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/rooms/*/problems/*").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/rooms/*/problems/*/solution").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/rooms/*/problems/my-problems").authenticated()

                        // 화상회의 일반 기능
                        .requestMatchers("/api/rooms/*/meeting/enter").authenticated()
                        .requestMatchers("/api/rooms/*/meeting/leave").authenticated()
                        .requestMatchers("/api/rooms/*/meeting/annotations").authenticated()

                        // === 5. 나머지 모든 요청은 인증 필요 ===
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}