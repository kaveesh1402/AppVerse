package com.appverse.backend.config;

import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * OpenAPI / Swagger UI configuration.
 * Defines API metadata and JWT Bearer security scheme.
 * Access Swagger UI at: http://localhost:8080/swagger-ui/index.html
 */
@Configuration
@SecurityScheme(
        name = "bearerAuth",
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT",
        description = "Enter your JWT token obtained from /api/auth/login"
)
public class SwaggerConfig {

    @Bean
    public OpenAPI appVerseOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("AppVerse API")
                        .description("""
                                AppVerse — Full-Stack App Marketplace REST API
                                
                                **Features:**
                                - JWT Authentication & Role-Based Access Control
                                - App publishing, search, and download tracking
                                - AI-powered review analysis (Gemini AI)
                                - Admin dashboard with analytics
                                
                                **Roles:** USER | DEVELOPER | ADMIN
                                
                                **How to use:** Login via `/api/auth/login`, copy the token, 
                                then click 'Authorize' and enter: `Bearer <your-token>`
                                """)
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("AppVerse Team")
                                .email("admin@appverse.com"))
                        .license(new License()
                                .name("MIT License")
                                .url("https://opensource.org/licenses/MIT"))
                );
    }
}
