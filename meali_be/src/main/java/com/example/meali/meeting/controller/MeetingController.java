package com.example.meali.meeting.controller;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.List;
import java.util.ArrayList;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.livekit.server.AccessToken;
import io.livekit.server.RoomJoin;
import io.livekit.server.RoomName;
import io.livekit.server.WebhookReceiver;
import livekit.LivekitWebhook.WebhookEvent;

@RestController
@RequestMapping("/api/meeting")
public class MeetingController {

	@Value("${livekit.api.key}")
	private String LIVEKIT_API_KEY;

	@Value("${livekit.api.secret}")
	private String LIVEKIT_API_SECRET;

	// 간단한 인메모리 방 관리 (실제 운영에서는 데이터베이스 사용 권장)
	private final Map<String, RoomInfo> rooms = new ConcurrentHashMap<>();
	private final Map<String, ParticipantInfo> participants = new ConcurrentHashMap<>();

	/**
	 * 토큰 생성 API
	 * @param params JSON object with roomName and participantName
	 * @return JSON object with the JWT token
	 */
	@PostMapping(value = "/token")
	public ResponseEntity<Map<String, String>> createToken(@RequestBody Map<String, String> params) {
		String roomName = params.get("roomName");
		String participantName = params.get("participantName");

		if (roomName == null || participantName == null) {
			return ResponseEntity.badRequest()
					.body(Map.of("errorMessage", "roomName and participantName are required"));
		}

		// 방 정보 업데이트
		updateRoomInfo(roomName, participantName);

		AccessToken token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
		token.setName(participantName);
		token.setIdentity(participantName);

		// 기본 권한 설정 (기존 방식 사용)
		token.addGrants(new RoomJoin(true), new RoomName(roomName));

		return ResponseEntity.ok(Map.of("token", token.toJwt()));
	}

	/**
	 * 방 참가자 목록 조회 API
	 * @param roomName 방 이름
	 * @return 참가자 목록
	 */
	@GetMapping(value = "/room/participants")
	public ResponseEntity<Map<String, Object>> getRoomParticipants(@RequestParam String roomName) {
		RoomInfo roomInfo = rooms.get(roomName);
		if (roomInfo == null) {
			return ResponseEntity.status(404)
					.body(Map.of("errorMessage", "Room not found"));
		}

		List<Map<String, Object>> participantList = new ArrayList<>();
		for (String participantId : roomInfo.getParticipants()) {
			ParticipantInfo info = participants.get(participantId);
			if (info != null) {
				participantList.add(Map.of(
						"participantId", participantId,
						"joinedAt", info.getJoinedAt(),
						"permissions", info.getPermissions()
				));
			}
		}

		return ResponseEntity.ok(Map.of(
				"roomName", roomName,
				"participantCount", participantList.size(),
				"participants", participantList
		));
	}

	/**
	 * 참가자 권한 업데이트 API (향후 사용)
	 * @param params participantId, permission, value
	 * @return 성공/실패 응답
	 */
	@PostMapping(value = "/participant/permission")
	public ResponseEntity<Map<String, String>> updateParticipantPermission(@RequestBody Map<String, Object> params) {
		String participantId = (String) params.get("participantId");
		String permission = (String) params.get("permission");
		Boolean value = (Boolean) params.get("value");

		if (participantId == null || permission == null || value == null) {
			return ResponseEntity.badRequest()
					.body(Map.of("errorMessage", "participantId, permission, and value are required"));
		}

		ParticipantInfo info = participants.get(participantId);
		if (info == null) {
			return ResponseEntity.status(404)
					.body(Map.of("errorMessage", "Participant not found"));
		}

		// 권한 업데이트
		info.getPermissions().put(permission, value);

		return ResponseEntity.ok(Map.of("message", "Permission updated successfully"));
	}

	/**
	 * LiveKit 웹훅 처리
	 */
	@PostMapping(value = "/livekit/webhook", consumes = "application/webhook+json")
	public ResponseEntity<String> receiveWebhook(@RequestHeader("Authorization") String authHeader, @RequestBody String body) {
		WebhookReceiver webhookReceiver = new WebhookReceiver(LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
		try {
			WebhookEvent event = webhookReceiver.receive(body, authHeader);
			System.out.println("LiveKit Webhook: " + event.toString());

			// 웹훅 이벤트에 따른 추가 처리
			handleWebhookEvent(event);

		} catch (Exception e) {
			System.err.println("Error validating webhook event: " + e.getMessage());
		}
		return ResponseEntity.ok("ok");
	}

	/**
	 * 방 정보 업데이트
	 */
	private void updateRoomInfo(String roomName, String participantName) {
		rooms.computeIfAbsent(roomName, k -> new RoomInfo(roomName));
		rooms.get(roomName).addParticipant(participantName);

		participants.computeIfAbsent(participantName, k -> new ParticipantInfo(participantName));
	}

	/**
	 * 웹훅 이벤트 처리
	 */
	private void handleWebhookEvent(WebhookEvent event) {
		switch (event.getEvent()) {
			case "participant_joined":
				System.out.println("참가자 입장: " + event.getParticipant().getIdentity());
				break;
			case "participant_left":
				System.out.println("참가자 퇴장: " + event.getParticipant().getIdentity());
				// 참가자 정보 정리
				cleanupParticipant(event.getParticipant().getIdentity());
				break;
			case "room_finished":
				System.out.println("방 종료: " + event.getRoom().getName());
				// 방 정보 정리
				cleanupRoom(event.getRoom().getName());
				break;
			default:
				System.out.println("처리되지 않은 이벤트: " + event.getEvent());
		}
	}

	/**
	 * 참가자 정보 정리
	 */
	private void cleanupParticipant(String participantId) {
		participants.remove(participantId);
		// 모든 방에서 해당 참가자 제거
		rooms.values().forEach(room -> room.removeParticipant(participantId));
	}

	/**
	 * 방 정보 정리
	 */
	private void cleanupRoom(String roomName) {
		RoomInfo roomInfo = rooms.remove(roomName);
		if (roomInfo != null) {
			// 해당 방의 모든 참가자 정보 정리
			roomInfo.getParticipants().forEach(participants::remove);
		}
	}

	// 내부 클래스들
	private static class RoomInfo {
		private final String roomName;
		private final List<String> participants = new ArrayList<>();
		private final long createdAt = System.currentTimeMillis();

		public RoomInfo(String roomName) {
			this.roomName = roomName;
		}

		public synchronized void addParticipant(String participantId) {
			if (!participants.contains(participantId)) {
				participants.add(participantId);
			}
		}

		public synchronized void removeParticipant(String participantId) {
			participants.remove(participantId);
		}

		public List<String> getParticipants() { return new ArrayList<>(participants); }
		public String getRoomName() { return roomName; }
		public long getCreatedAt() { return createdAt; }
	}

	private static class ParticipantInfo {
		private final String participantId;
		private final long joinedAt = System.currentTimeMillis();
		private final Map<String, Boolean> permissions = new ConcurrentHashMap<>();

		public ParticipantInfo(String participantId) {
			this.participantId = participantId;
			// 기본 권한 설정
			permissions.put("canSpeak", true);
			permissions.put("canShare", true);
			permissions.put("canAnnotate", true);
		}

		public String getParticipantId() { return participantId; }
		public long getJoinedAt() { return joinedAt; }
		public Map<String, Boolean> getPermissions() { return permissions; }
	}
}