package com.example.meali.websocket;

import com.example.meali.meeting.handler.AnnotationWebSocketHandler;
import com.example.meali.meeting.handler.VideoCallWebSocketHandler;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final AnnotationWebSocketHandler annotationWebSocketHandler;
    private final VideoCallWebSocketHandler videoCallWebSocketHandler;

    public WebSocketConfig(AnnotationWebSocketHandler annotationWebSocketHandler,
                           VideoCallWebSocketHandler videoCallWebSocketHandler) {
        this.annotationWebSocketHandler = annotationWebSocketHandler;
        this.videoCallWebSocketHandler = videoCallWebSocketHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        // Annotation 기능 - 실제 서비스용 (미팅 기반)
        registry.addHandler(annotationWebSocketHandler, "/ws/annotation/{meetingId}")
                .setAllowedOrigins("*");
        // 화상통화 시그널링 - WebRTC 신호 교환
        registry.addHandler(videoCallWebSocketHandler, "/ws/video-call/{roomId}")
                .setAllowedOrigins("*");
    }
}