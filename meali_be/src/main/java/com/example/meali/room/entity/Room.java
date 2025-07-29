package com.example.meali.room.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import com.example.meali.problem.entity.RoomProblem;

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

    @OneToMany(mappedBy = "room", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<RoomProblem> roomProblems = new HashSet<>();

    public void addMember(RoomMember member) {
        members.add(member);
        member.setRoom(this);
        this.participantCount = members.size();
    }

    public void removeMember(RoomMember member) {
        members.remove(member);
        this.participantCount = members.size();
    }

    public void addRoomProblem(RoomProblem roomProblem) {
        roomProblems.add(roomProblem);
        roomProblem.setRoom(this);
    }

    public void removeRoomProblem(RoomProblem roomProblem) {
        roomProblems.remove(roomProblem);
    }
}