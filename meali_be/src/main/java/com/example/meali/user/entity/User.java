package com.example.meali.user.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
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
@NoArgsConstructor
public class User {
    @Id
    @Column(length = 36)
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

    @Column(length = 20, nullable = false)
    private UserRole role;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private Parent parent;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id")
    private Teacher teacher;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
