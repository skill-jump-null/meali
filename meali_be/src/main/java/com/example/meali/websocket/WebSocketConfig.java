package com.example.meali.websocket;

import com.example.meali.websocket.handler.AnnotationWebSocketHandler;
import com.example.meali.websocket.handler.CanvasWebSocketHandler;
import com.example.meali.websocket.handler.VideoCallWebSocketHandler;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final CanvasWebSocketHandler canvasWebSocketHandler;
    private final AnnotationWebSocketHandler annotationWebSocketHandler;
    private final VideoCallWebSocketHandler videoCallWebSocketHandler;

    public WebSocketConfig(CanvasWebSocketHandler canvasWebSocketHandler,
                          AnnotationWebSocketHandler annotationWebSocketHandler,
                          VideoCallWebSocketHandler videoCallWebSocketHandler) {
        this.canvasWebSocketHandler = canvasWebSocketHandler;
        this.annotationWebSocketHandler = annotationWebSocketHandler;
        this.videoCallWebSocketHandler = videoCallWebSocketHandler;
    }

<<<<<<< HEAD


=======
>>>>>>> fe61e4c7080a27c7e683a01806d32c7aaaed8883
    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        // Canvas 그리기 기능 - 실시간 필기, 그림 그리기
        registry.addHandler(canvasWebSocketHandler, "/ws/canvas/{roomId}")
                .setAllowedOrigins("*");
        // Annotation 기능 - 실제 서비스용 (미팅 기반)
        registry.addHandler(annotationWebSocketHandler, "/ws/annotation/{meetingId}")
                .setAllowedOrigins("*");
        // 화상통화 시그널링 - WebRTC 신호 교환
        registry.addHandler(videoCallWebSocketHandler, "/ws/video-call/{roomId}")
                .setAllowedOrigins("*");
    }
}