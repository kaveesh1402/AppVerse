package com.appverse.backend.config;

import com.appverse.backend.entity.App;
import com.appverse.backend.entity.Role;
import com.appverse.backend.entity.User;
import com.appverse.backend.repository.AppRepository;
import com.appverse.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Slf4j
@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final UserRepository userRepository;
    private final AppRepository appRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public CommandLineRunner seedData() {
        return args -> {
            // --- Seed Admin ---
            if (!userRepository.existsByEmail("admin@appverse.com")) {
                User admin = User.builder()
                        .name("AppVerse Admin")
                        .email("admin@appverse.com")
                        .password(passwordEncoder.encode("admin123"))
                        .role(Role.ADMIN)
                        .build();
                userRepository.save(admin);
                log.info("✅ Seeded admin user: admin@appverse.com / admin123");
            }

            // --- Seed Demo User ---
            if (!userRepository.existsByEmail("user@appverse.com")) {
                User demoUser = User.builder()
                        .name("Demo User")
                        .email("user@appverse.com")
                        .password(passwordEncoder.encode("user1234"))
                        .role(Role.USER)
                        .build();
                userRepository.save(demoUser);
                log.info("✅ Seeded demo user: user@appverse.com / user1234");
            }

            // --- Seed Developer ---
            User developer;
            if (!userRepository.existsByEmail("dev@appverse.com")) {
                developer = User.builder()
                        .name("Demo Developer")
                        .email("dev@appverse.com")
                        .password(passwordEncoder.encode("dev12345"))
                        .role(Role.DEVELOPER)
                        .build();
                userRepository.save(developer);
                log.info("✅ Seeded developer user: dev@appverse.com / dev12345");
            } else {
                developer = userRepository.findByEmail("dev@appverse.com").orElse(null);
            }

            // --- Seed Dummy Apps ---
            if (appRepository.count() == 0 && developer != null) {
                Object[][] appsData = {
                    {"TaskFlow Pro", "Productivity", "2.4.1", 48200L,
                     "The ultimate task management app powered by AI. Organize your work, set priorities, and let smart suggestions keep you on track. Features Kanban boards, time tracking, and team collaboration tools.",
                     "v2.4.1: Added AI-powered task prioritization, improved Kanban board performance, fixed sync issues on mobile, new dark mode enhancements.",
                     "✅"},
                    {"PixelCraft Studio", "Design", "1.8.0", 32100L,
                     "Professional graphic design tool right in your pocket. Edit photos, create illustrations, and design logos with an intuitive touch interface and powerful layer system.",
                     "v1.8.0: Introducing vector export, new gradient tool, 50+ new brushes, performance improvements for large canvases.",
                     "🎨"},
                    {"CodeSnap", "Developer Tools", "3.0.2", 19750L,
                     "Instantly capture, annotate, and share beautiful screenshots of your code. Supports 50+ languages with syntax highlighting and custom themes. Perfect for documentation and social sharing.",
                     "v3.0.2: Added GitHub integration, 10 new themes including Dracula and Nord, fixed line-number rendering bug, new watermark options.",
                     "💻"},
                    {"MoneyMind", "Finance", "4.1.0", 87300L,
                     "Take control of your finances with AI-powered budgeting. Track expenses, set savings goals, and get personalized investment insights. Connects securely with 10,000+ banks worldwide.",
                     "v4.1.0: New investment portfolio tracker, improved AI budget predictions, CSV export, currency conversion for 150+ currencies.",
                     "💰"},
                    {"LearnSphere", "Education", "2.2.5", 55400L,
                     "An adaptive learning platform that builds personalized study plans based on your learning style and pace. Features flashcards, quizzes, and video lessons across 200+ subjects.",
                     "v2.2.5: Added spaced-repetition algorithm, new STEM subject packs, improved accessibility for screen readers, offline mode for lessons.",
                     "📚"},
                    {"FitSync", "Health & Fitness", "1.5.3", 64100L,
                     "Your AI personal trainer. Get custom workout plans, track nutrition, and monitor your health metrics — all synced with your wearable devices for a complete fitness picture.",
                     "v1.5.3: Apple Watch Ultra support, new HIIT workout library, improved calorie tracking accuracy, sleep quality analysis.",
                     "💪"},
                    {"StreamDeck Mobile", "Entertainment", "5.0.1", 120000L,
                     "Control your entire streaming setup from your phone. Manage scenes, trigger sound effects, and interact with your audience on Twitch, YouTube, and more from a single, customizable dashboard.",
                     "v5.0.1: YouTube Shorts integration, new Stream Alerts widget, reduced latency by 40%, customizable button haptics.",
                     "🎮"},
                    {"VaultPass", "Security", "2.9.0", 41800L,
                     "Military-grade password manager with zero-knowledge encryption. Store unlimited passwords, generate strong credentials, and autofill across all your apps and browsers securely.",
                     "v2.9.0: Passkey support (WebAuthn), emergency access feature, improved browser extension, TOTP authenticator built-in.",
                     "🔐"},
                    {"WeatherSphere", "Weather", "1.3.0", 28600L,
                     "Hyper-local weather forecasting with stunning animated visualizations. Get minute-by-minute precipitation, UV index alerts, and severe weather notifications for any location worldwide.",
                     "v1.3.0: New radar map layer, air quality index, pollen tracker, 14-day extended forecast, widget redesign.",
                     "🌤️"},
                    {"Podcast Hub", "Media", "3.6.2", 73500L,
                     "Discover and listen to millions of podcasts in one elegant app. Features AI-powered recommendations, speed control, sleep timer, and offline downloads for seamless listening on the go.",
                     "v3.6.2: AI-powered chapter summaries, cross-device sync, Spotify import, new Chapter Art display, improved search with transcripts.",
                     "🎙️"}
                };

                for (Object[] data : appsData) {
                    App app = App.builder()
                            .name((String) data[0])
                            .category((String) data[1])
                            .version((String) data[2])
                            .downloadCount((Long) data[3])
                            .description((String) data[4])
                            .releaseNotes((String) data[5])
                            .iconEmoji((String) data[6])
                            .isActive(true)
                            .developer(developer)
                            .build();
                    appRepository.save(app);
                }
                log.info("✅ Seeded 10 dummy applications with emoji icons into the marketplace.");
            }
        };
    }
}
