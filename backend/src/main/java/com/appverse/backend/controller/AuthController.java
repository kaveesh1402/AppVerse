package com.appverse.backend.controller;

import com.appverse.backend.dto.request.LoginRequest;
import com.appverse.backend.dto.request.SignupRequest;
import com.appverse.backend.dto.response.JwtResponse;
import com.appverse.backend.dto.response.MessageResponse;
import com.appverse.backend.entity.Role;
import com.appverse.backend.entity.User;
import com.appverse.backend.exception.DuplicateResourceException;
import com.appverse.backend.repository.UserRepository;
import com.appverse.backend.security.JwtUtils;
import com.appverse.backend.security.UserDetailsImpl;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for authentication operations.
 * Handles user registration and JWT-based login.
 */
@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "User registration and JWT login")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder encoder;
    private final JwtUtils jwtUtils;

    @Operation(summary = "Login and get JWT token",
            description = "Authenticates the user and returns a signed JWT token valid for 24 hours")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Login successful — JWT returned"),
            @ApiResponse(responseCode = "400", description = "Validation failed"),
            @ApiResponse(responseCode = "401", description = "Invalid credentials")
    })
    @PostMapping("/login")
    public ResponseEntity<JwtResponse> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        log.info("Login attempt for email: '{}'", loginRequest.getEmail());

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        String role = userDetails.getAuthorities().iterator().next().getAuthority();

        String name = userRepository.findByEmail(userDetails.getUsername())
                .map(User::getName).orElse("");

        log.info("Login successful for '{}' with role: {}", loginRequest.getEmail(), role);
        return ResponseEntity.ok(new JwtResponse(jwt, userDetails.getId(), userDetails.getUsername(), name, role));
    }

    @Operation(summary = "Register a new user account",
            description = "Creates a new user account. Role can be: user (default), developer, admin.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Registration successful"),
            @ApiResponse(responseCode = "400", description = "Validation failed"),
            @ApiResponse(responseCode = "409", description = "Email already registered")
    })
    @PostMapping("/register")
    public ResponseEntity<MessageResponse> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        log.info("Registration attempt for email: '{}'", signUpRequest.getEmail());

        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            log.warn("Registration failed — email already in use: '{}'", signUpRequest.getEmail());
            throw new DuplicateResourceException("User", "email", signUpRequest.getEmail());
        }

        Role role;
        if (signUpRequest.getRole() == null) {
            role = Role.USER;
        } else {
            role = switch (signUpRequest.getRole().toLowerCase()) {
                case "admin" -> Role.ADMIN;
                case "developer" -> Role.DEVELOPER;
                default -> Role.USER;
            };
        }

        User user = User.builder()
                .name(signUpRequest.getName())
                .email(signUpRequest.getEmail())
                .password(encoder.encode(signUpRequest.getPassword()))
                .role(role)
                .isActive(true)
                .build();

        userRepository.save(user);
        log.info("User '{}' registered successfully with role: {}", signUpRequest.getEmail(), role);
        return ResponseEntity.ok(new MessageResponse("User registered successfully!"));
    }
}
