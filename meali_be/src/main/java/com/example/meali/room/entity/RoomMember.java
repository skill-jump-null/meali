package com.example.meali.room.entity;

//import com.example.meali.user.entity.User;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "room_member",
        indexes = @Index(name = "idx_room_member_user_id", columnList = "user_id"))
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class RoomMember {

    @EmbeddedId
    private RoomMemberId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("roomId")
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

//    @ManyToOne(fetch = FetchType.LAZY)
//    @MapsId("userId")
//    @JoinColumn(name = "user_id", nullable = false)
//    private User user;

    public void setRoom(Room room) {
        this.room = room;
    }

//    public void setUser(User user) {
//        this.user = user;
//    }
}