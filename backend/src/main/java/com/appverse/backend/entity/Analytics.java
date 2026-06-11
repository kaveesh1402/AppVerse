package com.appverse.backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "analytics")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Analytics {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long downloads;
    private Double revenue;
    
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "app_id")
    private App app;
}
