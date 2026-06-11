package com.appverse.backend.repository;

import com.appverse.backend.entity.App;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AppRepository extends JpaRepository<App, Long> {
    List<App> findByCategory(String category);
    List<App> findByDeveloperId(Long developerId);
    List<App> findByNameContainingIgnoreCase(String name);
    List<App> findTop10ByOrderByDownloadCountDesc();
}
