package com.example.chatservice.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
@Slf4j
public class RoomSubscriptionService {

    // userId -> Set<roomId> 매핑 (사용자가 구독한 방들)
    private final Map<String, Set<String>> userRoomSubscriptions = new ConcurrentHashMap<>();

    // roomId -> Set<userId> 매핑 (방에 구독한 사용자들)
    private final Map<String, Set<String>> roomUserSubscriptions = new ConcurrentHashMap<>();

    public void subscribeRoom(String userId, String roomId) {
        // 사용자의 구독 방 목록에 추가
        userRoomSubscriptions.computeIfAbsent(userId, k -> ConcurrentHashMap.newKeySet())
                .add(roomId);

        // 방의 구독 사용자 목록에 추가
        roomUserSubscriptions.computeIfAbsent(roomId, k -> ConcurrentHashMap.newKeySet())
                .add(userId);

        log.info("사용자 {} 방 {} 구독 완료", userId, roomId);
    }

    public void unsubscribeRoom(String userId, String roomId) {
        // 사용자의 구독 방 목록에서 제거
        Set<String> userRooms = userRoomSubscriptions.get(userId);
        if (userRooms != null) {
            userRooms.remove(roomId);
            if (userRooms.isEmpty()) {
                userRoomSubscriptions.remove(userId);
            }
        }

        // 방의 구독 사용자 목록에서 제거
        Set<String> roomUsers = roomUserSubscriptions.get(roomId);
        if (roomUsers != null) {
            roomUsers.remove(userId);
            if (roomUsers.isEmpty()) {
                roomUserSubscriptions.remove(roomId);
            }
        }

        log.info("사용자 {} 방 {} 구독 해제", userId, roomId);
    }

    public void unsubscribeAllRooms(String userId) {
        Set<String> userRooms = userRoomSubscriptions.remove(userId);
        if (userRooms == null) return;
        for (String roomId : userRooms) {
            Set<String> roomUsers = roomUserSubscriptions.get(roomId);
            if (roomUsers == null) continue;
            roomUsers.remove(userId);
            if (roomUsers.isEmpty()) {
                roomUserSubscriptions.remove(roomId);
            }
        }
        log.info("사용자 {} 모든 방 구독 해제", userId);
    }

    public Set<String> getUsersInRoom(String roomId) {
        return roomUserSubscriptions.getOrDefault(roomId, Set.of());
    }

    public Set<String> getUserSubscribedRooms(String userId) {
        return userRoomSubscriptions.getOrDefault(userId, Set.of());
    }
}