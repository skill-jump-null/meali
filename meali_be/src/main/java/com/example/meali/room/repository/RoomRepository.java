package com.example.meali.room.repository;

import com.example.meali.room.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Room, String> {

    List<Room> findAllByMembersUserId(String userId);
    Optional<Room> findByIdAndMembersUserId(String roomId, String userId);

}
