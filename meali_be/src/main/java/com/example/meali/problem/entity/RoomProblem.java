package com.example.meali.problem.entity;

import com.example.meali.room.entity.Room;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "room_problem")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class RoomProblem {

    @Id
    @Column(length = 36, nullable = false)
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    private Problem problem;

    public void setRoom(Room room) {
        this.room = room;
    }

    public void setProblem(Problem problem) {
        this.problem = problem;
    }
} 