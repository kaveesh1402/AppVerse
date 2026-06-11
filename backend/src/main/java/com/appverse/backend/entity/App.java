package com.appverse.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "apps")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class App {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    
    @Column(length = 2000)
    private String description;
    
    private String category;
    private String version;
    
    @Column(length = 2000)
    private String releaseNotes;
    
    private Long downloadCount;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "developer_id")
    private User developer;
    
    @OneToMany(mappedBy = "app", cascade = CascadeType.ALL)
    private List<Review> reviews;
    
    @OneToMany(mappedBy = "app", cascade = CascadeType.ALL)
    private List<Download> downloads;
}
