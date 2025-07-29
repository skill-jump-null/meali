package com.example.meali.problem.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "problem")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Problem {

    @Id
    @Column(length = 36, nullable = false)
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(length = 200, nullable = false)
    private String title;

    @Column(length = 500)
    private String image;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String question;

    @Column(columnDefinition = "TEXT")
    private String answer;

    @Column(name = "answer_visibility", nullable = false)
    @Builder.Default
    private boolean answerVisibility = false;

    @Column(columnDefinition = "TEXT")
    private String annotation;

    @Column(name = "created_by", length = 36, nullable = false)
    private String createdBy;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "problem", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private Set<RoomProblem> roomProblems = new HashSet<>();

    public void addRoomProblem(RoomProblem roomProblem) {
        roomProblems.add(roomProblem);
        roomProblem.setProblem(this);
    }

    public void removeRoomProblem(RoomProblem roomProblem) {
        roomProblems.remove(roomProblem);
    }

    public void updateAnswerVisibility(boolean visibility) {
        this.answerVisibility = visibility;
    }

    public void updateAnswer(String answer) {
        this.answer = answer;
    }
} 