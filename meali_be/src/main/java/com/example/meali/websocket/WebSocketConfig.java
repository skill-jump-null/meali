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

    @Autowired
    private CanvasWebSocketHandler canvasWebSocketHandler;
<<<<<<< HEAD

    @Autowired
    private AnnotationWebSocketHandler annotationWebSocketHandler; // 추가

    @Autowired
    private VideoCallWebSocketHandler videoCallWebSocketHandler;

=======
>>>>>>> 5799a51489145fb51694ae9d7eefd0d8eae6ba25

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        
        // Canvas 그리기 기능 - 실시간 필기, 그림 그리기
        registry.addHandler(canvasWebSocketHandler, "/ws/canvas/{roomId}")
                .setAllowedOrigins("*");
        // Annotation 기능 - 실제 서비스용 (미팅 기반)
        registry.addHandler(annotationWebSocketHandler, "/ws/annotation/{meetingId}")
                .setAllowedOrigins("*");
        
        // 향후 확장 가능한 기능들
        /*
        // 화상통화 시그널링 - WebRTC 신호 교환
        registry.addHandler(videoCallWebSocketHandler, "/ws/video-call/{roomId}")
                .setAllowedOrigins("*");
        
        // 실시간 알림 - 시스템 알림, 사용자 상태 등
        registry.addHandler(notificationWebSocketHandler, "/ws/notification/{userId}")
                .setAllowedOrigins("*");
        
        // 파일 전송 상태 - 업로드/다운로드 진행률
        registry.addHandler(fileTransferWebSocketHandler, "/ws/file-transfer/{roomId}")
                .setAllowedOrigins("*");
        
        // 사용자 활동 추적 - 마우스 커서, 타이핑 상태 등
        registry.addHandler(userActivityWebSocketHandler, "/ws/user-activity/{roomId}")
                .setAllowedOrigins("*");
        */
    }
}