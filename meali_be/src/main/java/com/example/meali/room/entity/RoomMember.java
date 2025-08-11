package com.example.meali.room.entity;

import com.example.meali.common.entity.BaseEntity;
import com.example.meali.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

@Entity
@Table(name = "room_member",
        indexes = @Index(name = "idx_room_member_user_id", columnList = "user_id"))
@SQLDelete(sql = "UPDATE room_member SET deleted = true WHERE room_id = ? AND user_id = ?")
@SQLRestriction("deleted = false")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class RoomMember extends BaseEntity {

    @EmbeddedId
    private RoomMemberId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("roomId")
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("userId")
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    public void setRoom(Room room) {
        this.room = room;
    }


    public void setUser(User user) {
        this.user = user;
    }

}