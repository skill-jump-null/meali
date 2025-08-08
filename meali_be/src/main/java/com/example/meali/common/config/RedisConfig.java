package com.example.meali.common.config;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.PropertyAccessor;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.jsontype.impl.LaissezFaireSubTypeValidator;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

/**
 * Redis 설정 클래스
 * - Redis 연결 및 직렬화 설정
 * - 토큰 관리를 위한 RedisTemplate 빈 생성
 */
@Slf4j
@Configuration
public class RedisConfig {

    /**
     * Redis 호스트 정보 (application.properties에서 주입)
     * 기본값: localhost (로컬 개발환경용)
     */
    @Value("${spring.data.redis.host:localhost}")
    private String redisHost;

    /**
     * Redis 포트 정보 (application.properties에서 주입)
     * 기본값: 6379 (Redis 기본 포트)
     */
    @Value("${spring.data.redis.port:6379}")
    private int redisPort;

    /**
     * Lettuce 기반 Redis 연결 팩토리 설정
     * - Lettuce: Spring Boot 2.x부터 기본 Redis 클라이언트
     * - 비동기/논블로킹 처리 지원, 커넥션 풀링 제공
     * 
     * @return Redis 연결을 관리하는 팩토리 객체
     */
    @Bean
    public LettuceConnectionFactory redisConnectionFactory() {
        log.info("Redis 연결 설정 - Host: {}, Port: {}", redisHost, redisPort);
        return new LettuceConnectionFactory(redisHost, redisPort);
    }

    /**
     * 범용 RedisTemplate 설정 (Object 타입 저장용)
     * - Key: String 직렬화 (Redis 키는 항상 문자열)
     * - Value: JSON 직렬화 (복잡한 객체도 저장 가능)
     * 
     * 사용 예시:
     * - 사용자 정보 캐싱: redisTemplate.opsForValue().set("user:123", userObject)
     * - 세션 데이터 저장: redisTemplate.opsForHash().put("session:abc", "key", value)
     * 
     * @param connectionFactory Redis 연결 팩토리
     * @return 설정된 RedisTemplate 객체
     */
    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
        log.info("RedisTemplate<String, Object> 설정 시작");
        
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);

        // Key 직렬화: Redis의 Key는 항상 String으로 저장
        template.setKeySerializer(new StringRedisSerializer());
        template.setHashKeySerializer(new StringRedisSerializer());

        // Value 직렬화: JSON 형태로 저장 (객체 저장 시 유용)
        GenericJackson2JsonRedisSerializer jsonSerializer = createJsonSerializer();
        template.setValueSerializer(jsonSerializer);
        template.setHashValueSerializer(jsonSerializer);

        // 기본 직렬화 설정 (위에서 지정하지 않은 경우 사용)
        template.setDefaultSerializer(jsonSerializer);

        template.afterPropertiesSet();
        log.info("RedisTemplate<String, Object> 설정 완료");
        return template;
    }

    /**
     * String 전용 RedisTemplate 설정 (토큰 저장용 최적화)
     * - Key, Value 모두 String 직렬화
     * - 토큰과 같은 단순 문자열 저장에 최적화
     * 
     * 사용 예시:
     * - Access Token 블랙리스트: stringRedisTemplate.opsForValue().set("blacklist:token123", "blocked")
     * - Refresh Token 저장: stringRedisTemplate.opsForValue().set("refresh:user123", "randomToken")
     * 
     * @param connectionFactory Redis 연결 팩토리
     * @return 설정된 StringRedisTemplate 객체
     */
    @Bean
    public StringRedisTemplate stringRedisTemplate(RedisConnectionFactory connectionFactory) {
        log.info("StringRedisTemplate 설정 시작");
        
        StringRedisTemplate template = new StringRedisTemplate(connectionFactory);
        
        log.info("StringRedisTemplate 설정 완료");
        return template;
    }

    /**
     * JSON 직렬화를 위한 ObjectMapper 설정
     * - Java 8 시간 타입 지원 (LocalDateTime, LocalDate 등)
     * - 모든 필드 접근 허용 (private 필드도 직렬화)
     * - 타입 정보 포함으로 역직렬화 시 정확한 타입 복원
     * 
     * @return 설정된 JSON 직렬화기
     */
    private GenericJackson2JsonRedisSerializer createJsonSerializer() {
        ObjectMapper objectMapper = new ObjectMapper();
        
        // Java 8 시간 모듈 등록 (LocalDateTime 등을 JSON으로 변환)
        objectMapper.registerModule(new JavaTimeModule());
        
        // 모든 필드에 접근 허용 (private, protected 필드도 직렬화)
        objectMapper.setVisibility(PropertyAccessor.ALL, JsonAutoDetect.Visibility.ANY);
        
        // 타입 정보를 포함하여 역직렬화 시 정확한 클래스로 복원
        objectMapper.activateDefaultTyping(
            LaissezFaireSubTypeValidator.instance,
            ObjectMapper.DefaultTyping.NON_FINAL
        );
        
        return new GenericJackson2JsonRedisSerializer(objectMapper);
    }
}