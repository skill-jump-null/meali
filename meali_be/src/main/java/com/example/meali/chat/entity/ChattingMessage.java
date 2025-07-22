package com.example.meali.chat.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.GenericGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "chatting_message")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ChattingMessage {

    @Id
    @GeneratedValue(generator = "uuid")
    @GenericGenerator(name = "uuid", strategy = "uuid2")
    @Column(name = "id", length = 36)
    private String id;

    @Column(name = "room_id", nullable = false, length = 36)
    private String roomId;

    @Column(name = "user_id", nullable = false, length = 36)
    private String userId;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "chatting_id", length = 36)
    private String chattingId;

    @Builder
    public ChattingMessage(String roomId, String userId, String content, String chattingId) {
        this.roomId = roomId;
        this.userId = userId;
        this.content = content;
        this.chattingId = chattingId;
        this.createdAt = LocalDateTime.now();
    }

    public void updateContent(String content) {
        this.content = content;
    }

    public boolean isReply() {
        return this.chattingId != null;
    }
}