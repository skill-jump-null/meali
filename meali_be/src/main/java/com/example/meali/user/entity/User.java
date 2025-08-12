package com.example.meali.user.entity;

import com.example.meali.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import java.time.LocalDate;

@Entity
@Table(name = "user", indexes = {
        @Index(name = "idx_email", columnList = "email"),
        @Index(name = "idx_email_password", columnList = "email, password")
})
@SQLDelete(sql = "UPDATE user SET deleted = true WHERE id = ?")
@SQLRestriction("deleted = false")
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User extends BaseEntity {
    @Id
    @Column(length = 36)
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(length = 100, nullable = false)
    private String name;

    @Column(length = 500)
    private String profileImage;

    @Column(length = 100)
    private String phoneNumber;

    @Column(length = 100)
    private String school;

    @Column(length = 20)
    private String grade;

    @Column
    private LocalDate birth;

    @Column(length = 1)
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

    // 멘토 생성
    public static User createMentor(String email, String password,
                                    String name, LocalDate birth, String sex,
                                    String phoneNumber, String school, String grade){
        return User.builder()
                .email(email)
                .password(password)
                .name(name)
                .birth(birth)
                .sex(sex)
                .phoneNumber(phoneNumber)
                .school(school)
                .grade(grade)
                .profileImage(null)
                .parentId(null)
                .teacherId(null)
                .role("MENTOR")
                .build();
    }

    // 멘티 생성
    public static User createMentee(String email, String password, String name,
                                    LocalDate birth, String sex, String phoneNumber,
                                    String school, String grade,
                                    String parentId, String teacherId){
        return User.builder()
                .email(email)
                .password(password)
                .name(name)
                .birth(birth)
                .sex(sex)
                .phoneNumber(phoneNumber)
                .school(school)
                .grade(grade)
                .profileImage(null)
                .parentId(parentId)
                .teacherId(teacherId)
                .role("MENTEE")
                .build();
    }

    // 관리자 생성
    public static User createAdmin(String email, String password,
                                   String name, String phoneNumber){
        return User.builder()
                .email(email)
                .password(password)
                .name(name)
                .phoneNumber(phoneNumber)
                .parentId(null)
                .school(null)
                .grade(null)
                .birth(null)
                .sex(null)
                .teacherId(null)
                .profileImage(null)
                .role("ADMIN")
                .build();
    }

    public void updateName(String name) {
        this.name = name;
    }

    public void updatePassword(String password) {
        this.password = password;
    }

    public void updatePhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public void updateSchool(String school) {
        this.school = school;
    }

    public void updateGrade(String grade) {
        this.grade = grade;
    }

    public void updateBirth(LocalDate birth) {
        this.birth = birth;
    }

    public void updateSex(String sex) {
        this.sex = sex;
    }

    public void updateProfileImage(String profileImage) {
        this.profileImage = profileImage;
    }

}
