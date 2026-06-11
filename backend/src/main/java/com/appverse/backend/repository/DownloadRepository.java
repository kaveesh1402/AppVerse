package com.appverse.backend.repository;

import com.appverse.backend.entity.Download;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DownloadRepository extends JpaRepository<Download, Long> {
    List<Download> findByAppId(Long appId);
    List<Download> findByUserId(Long userId);
    long countByAppId(Long appId);
}
