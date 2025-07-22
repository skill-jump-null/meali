package com.example.meali.websocket.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.net.URI;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArraySet;
import java.util.Map;
import java.util.Set;

public abstract class BaseWebSocketHandler extends TextWebSocketHandler {
    
    protected static final ObjectMapper objectMapper = new ObjectMapper();
    
    // 각 핸들러별로 독립적인 세션 관리
    protected final Map<String, Set<WebSocketSession>> roomSessions = new ConcurrentHashMap<>();
    
    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String roomId = extractRoomId(session);
        roomSessions.computeIfAbsent(roomId, k -> new CopyOnWriteArraySet<>()).add(session);
        
        onConnectionEstablished(session, roomId);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String roomId = extractRoomId(session);
        
        try {
            handleMessage(session, message, roomId);
        } catch (Exception e) {
            handleError(session, e, roomId);
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        String roomId = extractRoomId(session);
        
        Set<WebSocketSession> sessions = roomSessions.get(roomId);
        if (sessions != null) {
            sessions.remove(session);
            if (sessions.isEmpty()) {
                roomSessions.remove(roomId);
            }
        }
        
        onConnectionClosed(session, status, roomId);
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) throws Exception {
        String roomId = extractRoomId(session);
        handleError(session, exception, roomId);
    }

    // 공통 유틸리티 메서드
    protected String extractRoomId(WebSocketSession session) {
        URI uri = session.getUri();
        String path = uri.getPath();
        String[] segments = path.split("/");
        return segments[segments.length - 1];
    }
    
    protected void broadcastToRoom(String roomId, TextMessage message, WebSocketSession sender) {
        Set<WebSocketSession> sessions = roomSessions.get(roomId);
        if (sessions != null) {
            sessions.parallelStream()
                   .filter(s -> s.isOpen() && !s.equals(sender))
                   .forEach(s -> {
                       try {
                           s.sendMessage(message);
                       } catch (IOException e) {
                           // 연결이 끊어진 세션 제거
                           sessions.remove(s);
                       }
                   });
        }
    }
    
    protected int getRoomParticipantCount(String roomId) {
        Set<WebSocketSession> sessions = roomSessions.get(roomId);
        return sessions != null ? sessions.size() : 0;
    }

    // 추상 메서드 - 각 핸들러에서 구현
    protected abstract void onConnectionEstablished(WebSocketSession session, String roomId);
    protected abstract void handleMessage(WebSocketSession session, TextMessage message, String roomId) throws Exception;
    protected abstract void onConnectionClosed(WebSocketSession session, CloseStatus status, String roomId);
    protected abstract void handleError(WebSocketSession session, Throwable error, String roomId);
    protected abstract String getHandlerName();
}