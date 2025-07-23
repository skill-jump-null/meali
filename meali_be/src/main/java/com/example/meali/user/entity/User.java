package com.example.meali.user.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "user",indexes = {
        @Index(name = "idx_email",columnList = "email"),
        @Index(name = "idx_email_password", columnList = "email, password")
})
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {
    @Id
    @Column(length = 36)
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(length=100, nullable = false)
    private String name;

    @Column(length=500)
    private String profileImage;

    @Column(length=100)
    private String phoneNumber;

    @Column(length=100)
    private String school;

    @Column(length=20)
    private String grade;

    @Column
    private LocalDate birth;

    @Column(length=1)
    private String sex;

    @Column(name = "parent_id", length = 36)
    private String parentId;

    @Column(name = "teacher_id", length = 36)
    private String teacherId;

//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "parent_id")
//    private Parent parent;

//    @ManyToOne(fetch = FetchType.LAZY)
//    @JoinColumn(name = "teacher_id")
//    private Teacher teacher;

    @Column(length = 20, nullable = false)
    private String role;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    // 멘토 가입
    public User(String id, String email, String password, String name, LocalDate birth, String sex, String phoneNumber, String school, String grade, String role) {
        this.id = id;
        this.email = email;
        this.password = password;
        this.name = name;
        this.birth = birth;
        this.sex = sex;
        this.phoneNumber = phoneNumber;
        this.school = school;
        this.grade = grade;
        this.role = role;
    }

    // 멘티 가입
    public User(String id, String email, String password, String name, LocalDate birth, String sex, String phoneNumber, String school, String grade, String teacherId, String parentId, String role) {
        this.id = id;
        this.email = email;
        this.password = password;
        this.name = name;
        this.birth = birth;
        this.sex = sex;
        this.phoneNumber = phoneNumber;
        this.school = school;
        this.grade = grade;
        this.teacherId = teacherId;
        this.parentId = parentId;
        this.role = role;
    }

}
