package com.example.meali.user.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "teacher")
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor

public class Teacher {
    @Id
    @Column(length = 36)
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(length = 100, nullable = false)
    private String name;

    @Column(length = 20, nullable = false)
    private String phoneNumber;

//    // 담당 학생들
//    @OneToMany(mappedBy = "teacher")
//    private List<User> students = new ArrayList<>();

    public void updateName(String name) {
        this.name = name;
    }

    public void updatePhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }
}
