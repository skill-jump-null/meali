package com.example.meali.user.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "parent")
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Parent {
    @Id
    @Column(length = 36)
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(length = 100, nullable = false)
    private String name;

    @Column(length = 20, nullable = false)
    private String phoneNumber;

    @Column(length = 50, nullable = false)
    private String relation;

//    // 해당 학부모의 자녀들
//    @OneToMany(mappedBy = "parent")
//    private List<User> children = new ArrayList<>();

    public void updateName(String name) {
        this.name = name;
    }

    public void updatePhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public void updateRelation(String relation) {
        this.relation = relation;
    }

}
