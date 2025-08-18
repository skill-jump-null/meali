package com.example.meali.problem.Repository;

import com.example.meali.problem.entity.Problem;
import org.jetbrains.annotations.NotNull;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProblemRepository extends JpaRepository<Problem, String> {
    Optional<List<Problem>> findAllByUserIdAndRoomIdOrderByCreatedAtDesc(String userId, String roomId);

    @NotNull Optional<Problem> findById(@NotNull String id);
}
