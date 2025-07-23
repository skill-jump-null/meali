package com.example.meali.websocket.controller;

import com.example.meali.websocket.handler.CanvasWebSocketHandler;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/canvas")
@CrossOrigin(origins = "*")
public class WebSocketController {

    private final CanvasWebSocketHandler canvasWebSocketHandler;

    @Autowired
    public WebSocketController(CanvasWebSocketHandler canvasWebSocketHandler) {
        this.canvasWebSocketHandler = canvasWebSocketHandler;
    }

    /**
     * Canvas 방 상태 조회
     */
    @GetMapping("/room/{roomId}/status")
    public ResponseEntity<Map<String, Object>> getCanvasRoomStatus(@PathVariable String roomId) {
        Map<String, Object> response = new HashMap<>();
        response.put("roomId", roomId);
        response.put("participantCount", canvasWebSocketHandler.getRoomParticipantCount(roomId));
        response.put("isActive", canvasWebSocketHandler.isRoomActive(roomId));
        response.put("websocketUrl", "/ws/canvas/" + roomId);
        return ResponseEntity.ok(response);
    }

    /**
     * Canvas 방 초기화 (개발/테스트용)
     */
    @PostMapping("/room/{roomId}/clear")
    public ResponseEntity<String> clearCanvasRoom(@PathVariable String roomId) {
        canvasWebSocketHandler.clearRoom(roomId);
        return ResponseEntity.ok("Canvas room " + roomId + " cleared successfully");
    }

    /**
     * 전체 활성 방 목록 조회 (개발/테스트용)
     */
    @GetMapping("/rooms/active")
    public ResponseEntity<Map<String, Object>> getActiveRooms() {
        Map<String, Object> response = new HashMap<>();
        response.put("activeRooms", canvasWebSocketHandler.getActiveRooms());
        return ResponseEntity.ok(response);
    }
}