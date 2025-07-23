// 1. CanvasWebSocketTest.java - 간단한 기본 테스트
package com.example.meali.websocket;

import com.example.meali.websocket.dto.CanvasMessage;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.web.socket.*;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;

import java.net.URI;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class CanvasWebSocketTest {

    @LocalServerPort
    private int port;

    @Test
    void 웹소켓_연결_테스트() throws Exception {
        // Given
        String roomId = "test-room";
        String wsUrl = "ws://localhost:" + port + "/ws/canvas/" + roomId;

        StandardWebSocketClient client = new StandardWebSocketClient();
        ObjectMapper objectMapper = new ObjectMapper();
        BlockingQueue<String> messages = new LinkedBlockingQueue<>();

        WebSocketHandler handler = new WebSocketHandler() {
            @Override
            public void afterConnectionEstablished(WebSocketSession session) {
                System.out.println("✅ 웹소켓 연결 성공");
            }

            @Override
            public void handleMessage(WebSocketSession session, WebSocketMessage<?> message) {
                messages.offer(message.getPayload().toString());
                System.out.println("📩 메시지 수신: " + message.getPayload());
            }

            @Override
            public void handleTransportError(WebSocketSession session, Throwable exception) {
                System.err.println("❌ 전송 오류: " + exception.getMessage());
            }

            @Override
            public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) {
                System.out.println("🔌 연결 종료");
            }

            @Override
            public boolean supportsPartialMessages() {
                return false;
            }
        };

        // When
        CompletableFuture<WebSocketSession> future = client.execute(handler, null, URI.create(wsUrl));
        WebSocketSession session = future.get(5, TimeUnit.SECONDS);

        // Then
        assertTrue(session.isOpen(), "웹소켓 연결이 실패했습니다");

        // 환영 메시지 확인
        String welcomeMsg = messages.poll(3, TimeUnit.SECONDS);
        assertNotNull(welcomeMsg, "환영 메시지를 받지 못했습니다");

        CanvasMessage welcome = objectMapper.readValue(welcomeMsg, CanvasMessage.class);
        assertEquals("canvas_welcome", welcome.getType());

        session.close();
    }

    @Test
    void 그리기_메시지_전송_테스트() throws Exception {
        // Given
        String roomId = "draw-test-room";
        String wsUrl = "ws://localhost:" + port + "/ws/canvas/" + roomId;

        StandardWebSocketClient client = new StandardWebSocketClient();
        ObjectMapper objectMapper = new ObjectMapper();

        CompletableFuture<WebSocketSession> future = client.execute(new WebSocketHandler() {
            @Override
            public void afterConnectionEstablished(WebSocketSession session) {}
            @Override
            public void handleMessage(WebSocketSession session, WebSocketMessage<?> message) {}
            @Override
            public void handleTransportError(WebSocketSession session, Throwable exception) {}
            @Override
            public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) {}
            @Override
            public boolean supportsPartialMessages() { return false; }
        }, null, URI.create(wsUrl));
        WebSocketSession session = future.get(5, TimeUnit.SECONDS);

        // When - 그리기 메시지 전송
        CanvasMessage drawMessage = new CanvasMessage();
        drawMessage.setType("canvas_draw");
        drawMessage.setUserId("test-user");
        drawMessage.setFromX(10.0);
        drawMessage.setFromY(20.0);
        drawMessage.setToX(30.0);
        drawMessage.setToY(40.0);
        drawMessage.setColor("#FF0000");
        drawMessage.setSize(5);
        drawMessage.setTool("pen");

        String messageJson = objectMapper.writeValueAsString(drawMessage);
        session.sendMessage(new TextMessage(messageJson));

        // Then
        assertTrue(session.isOpen(), "그리기 메시지 전송 후 연결이 끊어졌습니다");

        session.close();
    }

    @Test
    void 두_클라이언트_그리기_동기화_테스트() throws Exception {
        // Given
        String roomId = "sync-test-room";
        String wsUrl = "ws://localhost:" + port + "/ws/canvas/" + roomId;

        StandardWebSocketClient client = new StandardWebSocketClient();
        ObjectMapper objectMapper = new ObjectMapper();

        BlockingQueue<String> client1Messages = new LinkedBlockingQueue<>();
        BlockingQueue<String> client2Messages = new LinkedBlockingQueue<>();

        // 첫 번째 클라이언트
        WebSocketHandler handler1 = new WebSocketHandler() {
            @Override
            public void afterConnectionEstablished(WebSocketSession session) {
                System.out.println("👤 클라이언트1 연결");
            }
            @Override
            public void handleMessage(WebSocketSession session, WebSocketMessage<?> message) {
                client1Messages.offer(message.getPayload().toString());
            }
            @Override
            public void handleTransportError(WebSocketSession session, Throwable exception) {}
            @Override
            public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) {}
            @Override
            public boolean supportsPartialMessages() { return false; }
        };

        // 두 번째 클라이언트
        WebSocketHandler handler2 = new WebSocketHandler() {
            @Override
            public void afterConnectionEstablished(WebSocketSession session) {
                System.out.println("👤 클라이언트2 연결");
            }
            @Override
            public void handleMessage(WebSocketSession session, WebSocketMessage<?> message) {
                client2Messages.offer(message.getPayload().toString());
            }
            @Override
            public void handleTransportError(WebSocketSession session, Throwable exception) {}
            @Override
            public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) {}
            @Override
            public boolean supportsPartialMessages() { return false; }
        };

        // When
        CompletableFuture<WebSocketSession> future1 = client.execute(handler1, null, URI.create(wsUrl));
        CompletableFuture<WebSocketSession> future2 = client.execute(handler2, null, URI.create(wsUrl));

        WebSocketSession session1 = future1.get(5, TimeUnit.SECONDS);
        WebSocketSession session2 = future2.get(5, TimeUnit.SECONDS);

        // 환영 메시지 소비
        client1Messages.poll(2, TimeUnit.SECONDS);
        client2Messages.poll(2, TimeUnit.SECONDS);

        // 클라이언트1에서 그리기
        CanvasMessage drawMessage = new CanvasMessage();
        drawMessage.setType("canvas_draw");
        drawMessage.setUserId("client1");
        drawMessage.setFromX(50.0);
        drawMessage.setFromY(60.0);
        drawMessage.setToX(70.0);
        drawMessage.setToY(80.0);
        drawMessage.setColor("#00FF00");
        drawMessage.setSize(3);
        drawMessage.setTool("pen");

        String drawJson = objectMapper.writeValueAsString(drawMessage);
        session1.sendMessage(new TextMessage(drawJson));

        // Then - 클라이언트2가 메시지를 받았는지 확인
        String receivedMessage = client2Messages.poll(3, TimeUnit.SECONDS);
        assertNotNull(receivedMessage, "클라이언트2가 그리기 메시지를 받지 못했습니다");

        CanvasMessage received = objectMapper.readValue(receivedMessage, CanvasMessage.class);
        assertEquals("canvas_draw", received.getType());
        assertEquals("client1", received.getUserId());
        assertEquals(50.0, received.getFromX());
        assertEquals(60.0, received.getFromY());

        System.out.println("✅ 그리기 동기화 성공!");

        session1.close();
        session2.close();
    }

    @Test
    void 캔버스_지우기_동기화_테스트() throws Exception {
        // Given
        String roomId = "clear-test-room";
        String wsUrl = "ws://localhost:" + port + "/ws/canvas/" + roomId;

        StandardWebSocketClient client = new StandardWebSocketClient();
        ObjectMapper objectMapper = new ObjectMapper();

        BlockingQueue<String> messages = new LinkedBlockingQueue<>();

        WebSocketHandler handler1 = new WebSocketHandler() {
            @Override
            public void afterConnectionEstablished(WebSocketSession session) {}
            @Override
            public void handleMessage(WebSocketSession session, WebSocketMessage<?> message) {}
            @Override
            public void handleTransportError(WebSocketSession session, Throwable exception) {}
            @Override
            public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) {}
            @Override
            public boolean supportsPartialMessages() { return false; }
        };

        WebSocketHandler handler2 = new WebSocketHandler() {
            @Override
            public void afterConnectionEstablished(WebSocketSession session) {}
            @Override
            public void handleMessage(WebSocketSession session, WebSocketMessage<?> message) {
                messages.offer(message.getPayload().toString());
            }
            @Override
            public void handleTransportError(WebSocketSession session, Throwable exception) {}
            @Override
            public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) {}
            @Override
            public boolean supportsPartialMessages() { return false; }
        };

        CompletableFuture<WebSocketSession> future1 = client.execute(handler1, null, URI.create(wsUrl));
        CompletableFuture<WebSocketSession> future2 = client.execute(handler2, null, URI.create(wsUrl));

        WebSocketSession session1 = future1.get(5, TimeUnit.SECONDS);
        WebSocketSession session2 = future2.get(5, TimeUnit.SECONDS);

        // 환영 메시지 소비
        messages.poll(2, TimeUnit.SECONDS);

        // When - 캔버스 지우기
        CanvasMessage clearMessage = new CanvasMessage();
        clearMessage.setType("canvas_clear");
        clearMessage.setUserId("cleaner");

        String clearJson = objectMapper.writeValueAsString(clearMessage);
        session1.sendMessage(new TextMessage(clearJson));

        // Then
        String receivedMessage = messages.poll(3, TimeUnit.SECONDS);
        assertNotNull(receivedMessage, "지우기 메시지가 전달되지 않았습니다");

        CanvasMessage received = objectMapper.readValue(receivedMessage, CanvasMessage.class);
        assertEquals("canvas_clear", received.getType());
        assertEquals("cleaner", received.getUserId());

        System.out.println("✅ 캔버스 지우기 동기화 성공!");

        session1.close();
        session2.close();
    }

    @Test
    void ping_pong_테스트() throws Exception {
        // Given
        String roomId = "ping-test-room";
        String wsUrl = "ws://localhost:" + port + "/ws/canvas/" + roomId;

        StandardWebSocketClient client = new StandardWebSocketClient();
        ObjectMapper objectMapper = new ObjectMapper();

        BlockingQueue<String> messages = new LinkedBlockingQueue<>();

        WebSocketHandler handler = new WebSocketHandler() {
            @Override
            public void afterConnectionEstablished(WebSocketSession session) {}
            @Override
            public void handleMessage(WebSocketSession session, WebSocketMessage<?> message) {
                messages.offer(message.getPayload().toString());
            }
            @Override
            public void handleTransportError(WebSocketSession session, Throwable exception) {}
            @Override
            public void afterConnectionClosed(WebSocketSession session, CloseStatus closeStatus) {}
            @Override
            public boolean supportsPartialMessages() { return false; }
        };

        CompletableFuture<WebSocketSession> future = client.execute(handler, null, URI.create(wsUrl));
        WebSocketSession session = future.get(5, TimeUnit.SECONDS);

        // 환영 메시지 소비
        messages.poll(2, TimeUnit.SECONDS);

        // When - Ping 전송
        CanvasMessage pingMessage = new CanvasMessage();
        pingMessage.setType("canvas_ping");
        pingMessage.setUserId("ping-user");

        String pingJson = objectMapper.writeValueAsString(pingMessage);
        session.sendMessage(new TextMessage(pingJson));

        // Then - Pong 수신
        String pongMessage = messages.poll(3, TimeUnit.SECONDS);
        assertNotNull(pongMessage, "Pong 응답을 받지 못했습니다");

        CanvasMessage pong = objectMapper.readValue(pongMessage, CanvasMessage.class);
        assertEquals("canvas_pong", pong.getType());
        assertEquals("system", pong.getUserId());

        System.out.println("✅ Ping-Pong 테스트 성공!");

        session.close();
    }
}