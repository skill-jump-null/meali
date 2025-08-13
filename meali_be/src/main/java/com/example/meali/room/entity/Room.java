package com.example.meali.room.entity;

import com.example.meali.common.entity.BaseEntity;
import com.example.meali.notice.entity.Notice;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "room")
@SQLDelete(sql = "UPDATE room SET deleted = true WHERE id = ?")
@SQLRestriction("deleted = false")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Room extends BaseEntity {

    @Id
    @Column(length = 36, nullable = false)
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(name = "participant_count", nullable = false)
    private int participantCount = 0;


    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "expired_at")
    private LocalDateTime expiredAt;

    @OneToMany(mappedBy = "room", cascade = CascadeType.ALL, orphanRemoval = true)
    @SQLRestriction("deleted = false")  // RoomMember에 soft delete 적용 -> Room 조회 시 삭제된 멤버는 제외
    private Set<RoomMember> members = new HashSet<>();
    
    @OneToMany(mappedBy = "room", cascade = CascadeType.REMOVE, fetch = FetchType.LAZY)
    @SQLRestriction("deleted = false")  // Notice에 soft delete 적용 -> Room 조회 시 삭제된 공지는 제외
    private Set<Notice> notices = new HashSet<>();

    public void addMember(RoomMember member) {
        members.add(member);
        member.setRoom(this);
        this.participantCount = members.size();
    }

    public void removeMember(RoomMember member) {
        members.remove(member);
        this.participantCount = members.size();
    }

    //  방 정보를 일괄 업데이트
    public void updateRoomInfo(LocalDateTime expiredAt, Integer participantCount) {
        this.expiredAt = expiredAt;
        this.participantCount = participantCount;
    }
}