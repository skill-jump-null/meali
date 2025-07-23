package com.example.meali.websocket.handler;

import com.example.meali.websocket.dto.AnnotationMessage;
import com.example.meali.websocket.dto.AddAnnotationRequest;
import com.example.meali.websocket.dto.AddAnnotationResponse;
import com.example.meali.websocket.service.AnnotationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

@Component
@RequiredArgsConstructor
@Slf4j
public class AnnotationWebSocketHandler extends BaseWebSocketHandler {
    
    private final AnnotationService annotationService;
    
    @Override
    protected void onConnectionEstablished(WebSocketSession session, String meetingId) {
        log.info("[ANNOTATION] 연결됨 - MeetingId: {}, SessionId: {}, 참여자 수: {}", 
                meetingId, session.getId(), getRoomParticipantCount(meetingId));
        
        // 새로운 참여자에게 현재 주석들 동기화
        sendCurrentAnnotations(session, meetingId);
    }
    
    @Override
    protected void handleMessage(WebSocketSession session, TextMessage message, String meetingId) throws Exception {
        String payload = message.getPayload();
        
        try {
            AnnotationMessage annotationMessage = objectMapper.readValue(payload, AnnotationMessage.class);
            
            if (!isValidAnnotationMessage(annotationMessage)) {
                sendErrorMessage(session, "잘못된 주석 메시지 형식입니다.");
                return;
            }
            
            switch (annotationMessage.getType()) {
                case "annotation_add":
                    handleAddAnnotation(session, annotationMessage, meetingId);
                    break;
                case "annotation_delete":
                    handleDeleteAnnotation(session, annotationMessage, meetingId);
                    break;
                case "annotation_clear":
                    handleClearAnnotations(session, annotationMessage, meetingId);
                    break;
                case "annotation_sync":
                    handleSyncRequest(session, annotationMessage, meetingId);
                    break;
                default:
                    log.warn("알 수 없는 주석 메시지 타입: {}", annotationMessage.getType());
                    sendErrorMessage(session, "알 수 없는 메시지 타입: " + annotationMessage.getType());
            }
        } catch (Exception e) {
            log.error("주석 메시지 처리 오류: {}", e.getMessage(), e);
            sendErrorMessage(session, "메시지 처리 중 오류가 발생했습니다: " + e.getMessage());
        }
    }
    
    @Override
    protected void onConnectionClosed(WebSocketSession session, CloseStatus status, String meetingId) {
        log.info("[ANNOTATION] 연결 해제됨 - MeetingId: {}, SessionId: {}, 남은 참여자 수: {}", 
                meetingId, session.getId(), getRoomParticipantCount(meetingId));
    }
    
    @Override
    protected void handleError(WebSocketSession session, Throwable error, String meetingId) {
        log.error("[ANNOTATION] 오류 발생 - MeetingId: {}, SessionId: {}, Error: {}", 
                meetingId, session.getId(), error.getMessage(), error);
    }
    
    @Override
    protected String getHandlerName() {
        return "ANNOTATION_HANDLER";
    }
    
    // 주석 전용 메서드들
    private void handleAddAnnotation(WebSocketSession session, AnnotationMessage message, String meetingId) {
        try {
            AddAnnotationRequest request = new AddAnnotationRequest();
            request.setUserId(message.getUserId());
            request.setUserName(message.getUserName());
            request.setType(message.getAnnotationType());
            request.setData(message.getData());
            request.setScreenWidth(message.getScreenWidth());
            request.setScreenHeight(message.getScreenHeight());
            
            AddAnnotationResponse response = annotationService.addAnnotation(meetingId, request);
            
            // 성공시 다른 참여자들에게 브로드캐스트
            if (response.isSuccess()) {
                message.setAnnotationId(response.getAnnotationId());
                broadcastAnnotationMessage(message, meetingId, session);
                
                log.info("[ANNOTATION] 주석 추가 완료 - 미팅: {}, 사용자: {}, ID: {}", 
                        meetingId, message.getUserId(), response.getAnnotationId());
            } else {
                sendErrorMessage(session, response.getMessage());
            }
        } catch (Exception e) {
            log.error("주석 추가 처리 실패: {}", e.getMessage(), e);
            sendErrorMessage(session, "주석 추가에 실패했습니다: " + e.getMessage());
        }
    }
    
    private void handleDeleteAnnotation(WebSocketSession session, AnnotationMessage message, String meetingId) {
        try {
            annotationService.deleteAnnotation(meetingId, message.getUserId(), message.getAnnotationId());
            
            // 성공시 다른 참여자들에게 브로드캐스트
            broadcastAnnotationMessage(message, meetingId, session);
            
            log.info("[ANNOTATION] 주석 삭제 완료 - 미팅: {}, 사용자: {}, ID: {}", 
                    meetingId, message.getUserId(), message.getAnnotationId());
        } catch (Exception e) {
            log.error("주석 삭제 처리 실패: {}", e.getMessage(), e);
            sendErrorMessage(session, "주석 삭제에 실패했습니다: " + e.getMessage());
        }
    }
    
    private void handleClearAnnotations(WebSocketSession session, AnnotationMessage message, String meetingId) {
        try {
            annotationService.clearAnnotations(meetingId);
            
            // 성공시 다른 참여자들에게 브로드캐스트
            broadcastAnnotationMessage(message, meetingId, session);
            
            log.info("[ANNOTATION] 모든 주석 삭제 완료 - 미팅: {}, 사용자: {}", 
                    meetingId, message.getUserId());
        } catch (Exception e) {
            log.error("주석 전체 삭제 처리 실패: {}", e.getMessage(), e);
            sendErrorMessage(session, "주석 삭제에 실패했습니다: " + e.getMessage());
        }
    }
    
    private void handleSyncRequest(WebSocketSession session, AnnotationMessage message, String meetingId) {
        sendCurrentAnnotations(session, meetingId);
    }
    
    private void sendCurrentAnnotations(WebSocketSession session, String meetingId) {
        try {
            var syncResponse = annotationService.getCurrentAnnotations(meetingId);
            
            AnnotationMessage syncMessage = new AnnotationMessage();
            syncMessage.setType("annotation_sync");
            syncMessage.setUserId("system");
            syncMessage.setData(syncResponse);
            
            sendMessageToSession(session, syncMessage);
            
            log.info("[ANNOTATION] 주석 동기화 전송 완료 - 미팅: {}, 주석 수: {}", 
                    meetingId, syncResponse.getAnnotations().size());
        } catch (Exception e) {
            log.error("주석 동기화 실패: {}", e.getMessage(), e);
            sendErrorMessage(session, "주석 동기화에 실패했습니다.");
        }
    }
    
    private boolean isValidAnnotationMessage(AnnotationMessage message) {
        if (message.getType() == null || message.getUserId() == null) {
            return false;
        }
        
        // 주석 추가의 경우 필수 필드 확인
        if ("annotation_add".equals(message.getType())) {
            return message.getAnnotationType() != null && 
                   message.getData() != null &&
                   message.getScreenWidth() != null && 
                   message.getScreenHeight() != null;
        }
        
        // 주석 삭제의 경우 ID 확인
        if ("annotation_delete".equals(message.getType())) {
            return message.getAnnotationId() != null;
        }
        
        return true;
    }
    
    private void broadcastAnnotationMessage(AnnotationMessage message, String meetingId, WebSocketSession sender) {
        try {
            String messageJson = objectMapper.writeValueAsString(message);
            broadcastToRoom(meetingId, new TextMessage(messageJson), sender);
        } catch (Exception e) {
            log.error("주석 메시지 브로드캐스트 실패: {}", e.getMessage(), e);
        }
    }
    
    private void sendMessageToSession(WebSocketSession session, AnnotationMessage message) {
        try {
            String messageJson = objectMapper.writeValueAsString(message);
            session.sendMessage(new TextMessage(messageJson));
        } catch (Exception e) {
            log.error("세션에 주석 메시지 전송 실패: {}", e.getMessage(), e);
        }
    }
    
    private void sendErrorMessage(WebSocketSession session, String errorMessage) {
        AnnotationMessage error = new AnnotationMessage();
        error.setType("annotation_error");
        error.setUserId("system");
        error.setMessage(errorMessage);
        sendMessageToSession(session, error);
    }
}