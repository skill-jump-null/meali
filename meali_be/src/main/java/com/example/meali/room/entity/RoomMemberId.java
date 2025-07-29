package com.example.meali.room.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

import java.io.Serializable;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
@Embeddable
public class RoomMemberId implements Serializable {

    @Column(name = "room_id", length = 36)
    private String roomId;

    @Column(name = "user_id", length = 36)
    private String userId;
}