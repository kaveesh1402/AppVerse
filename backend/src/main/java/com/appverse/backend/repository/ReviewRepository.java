package com.appverse.backend.repository;

import com.appverse.backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByAppId(Long appId);
    List<Review> findByUserId(Long userId);
    long countByAppId(Long appId);
    long countByIsFake(Boolean isFake);
}

