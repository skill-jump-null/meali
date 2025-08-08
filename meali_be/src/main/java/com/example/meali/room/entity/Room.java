package com.example.meali.room.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "room")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Room {

    @Id
    @Column(length = 36, nullable = false)
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "participant_count", nullable = false)
    private int participantCount = 0;

    @Column(length = 200, nullable = false)
    private String title;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "expired_at")
    private LocalDateTime expiredAt;

    @OneToMany(mappedBy = "room", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<RoomMember> members = new HashSet<>();

    public void addMember(RoomMember member) {
        members.add(member);
        member.setRoom(this);
        this.participantCount = members.size();
    }

    public void removeMember(RoomMember member) {
        members.remove(member);
        this.participantCount = members.size();
    }

    /**
     * 방 정보를 일괄 업데이트하는 메서드
     * 
     * @param expiredAt 새로운 만료일 (null이면 기존값 유지)
     * @param participantCount 새로운 참여자 수 (null이면 기존값 유지)
     */
    public void updateRoomInfo(LocalDateTime expiredAt, Integer participantCount) {
        if (expiredAt != null) {
            this.expiredAt = expiredAt;
        }
        if (participantCount != null) {
            this.participantCount = participantCount;
        }
    }
}