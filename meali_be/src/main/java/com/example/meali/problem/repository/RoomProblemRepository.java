package com.example.meali.problem.repository;

import com.example.meali.problem.entity.Problem;
import com.example.meali.problem.entity.RoomProblem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;


@Repository
public interface RoomProblemRepository extends JpaRepository<RoomProblem, String> {

    @Query("SELECT rp FROM RoomProblem rp WHERE rp.room.id = :roomId")
    List<RoomProblem> findByRoomId(@Param("roomId") String roomId);

    @Query("SELECT rp FROM RoomProblem rp WHERE rp.room.id = :roomId AND rp.problem.id = :problemId")
    Optional<RoomProblem> findByRoomIdAndProblemId(@Param("roomId") String roomId, @Param("problemId") String problemId);

    @Query("DELETE FROM RoomProblem rp WHERE rp.room.id = :roomId AND rp.problem.id = :problemId")
    void deleteByRoomIdAndProblemId(@Param("roomId") String roomId, @Param("problemId") String problemId);

    @Query("SELECT rp.problem FROM RoomProblem rp WHERE rp.room.id = :roomId")
    List<Problem> findProblemsByRoomId(@Param("roomId") String roomId);

    @Query("SELECT rp.problem FROM RoomProblem rp WHERE rp.room.id = :roomId AND rp.problem.id = :problemId")
    Optional<com.example.meali.problem.entity.Problem> findProblemByRoomIdAndProblemId(@Param("roomId") String roomId, @Param("problemId") String problemId);
} 