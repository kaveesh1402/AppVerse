package com.appverse.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppDTO {
    private Long id;
    private String name;
    private String description;
    private String category;
    private String version;
    private String releaseNotes;
    private Long downloadCount;
    private Long developerId;
    private String developerName;
}
