package com.example.meali.chat.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "chat_read_status")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@IdClass(ChatReadStatusId.class)
public class ChatReadStatus {

    @Id
    @Column(name = "room_id", length = 36)
    private String roomId;

    @Id
    @Column(name = "user_id", length = 36)
    private String userId;

    @Column(name = "last_read_time", nullable = false)
    private LocalDateTime lastReadTime;

    @Builder
    public ChatReadStatus(String roomId, String userId, LocalDateTime lastReadTime) {
        this.roomId = roomId;
        this.userId = userId;
        this.lastReadTime = lastReadTime != null ? lastReadTime : LocalDateTime.now();
    }

    public void updateLastReadTime() {
        this.lastReadTime = LocalDateTime.now();
    }
}