package com.example.meali.problem.repository;

import com.example.meali.problem.entity.Problem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProblemRepository extends JpaRepository<Problem, String> {

    @Query("SELECT p FROM Problem p JOIN p.roomProblems rp WHERE rp.room.id = :roomId")
    List<Problem> findByRoomId(@Param("roomId") String roomId);

    @Query("SELECT p FROM Problem p JOIN p.roomProblems rp WHERE rp.room.id = :roomId AND p.id = :problemId")
    Optional<Problem> findByRoomIdAndProblemId(@Param("roomId") String roomId, @Param("problemId") String problemId);

    @Query("SELECT CASE WHEN COUNT(p) > 0 THEN true ELSE false END FROM Problem p JOIN p.roomProblems rp WHERE rp.room.id = :roomId AND p.id = :problemId")
    boolean existsByRoomIdAndProblemId(@Param("roomId") String roomId, @Param("problemId") String problemId);

    @Query("SELECT p FROM Problem p WHERE p.createdBy = :userId ORDER BY p.createdAt DESC")
    List<Problem> findByCreatedBy(@Param("userId") String userId);
} 