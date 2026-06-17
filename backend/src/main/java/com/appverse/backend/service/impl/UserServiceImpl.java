package com.appverse.backend.service.impl;

import com.appverse.backend.dto.UserDTO;
import com.appverse.backend.entity.User;
import com.appverse.backend.exception.ResourceNotFoundException;
import com.appverse.backend.repository.UserRepository;
import com.appverse.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Implementation of UserService for user management operations.
 */
@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    @Override
    public List<UserDTO> getAllUsers() {
        log.debug("Fetching all users from the system");
        return userRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public UserDTO getUserById(Long id) {
        log.debug("Fetching user with ID: {}", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        return mapToDTO(user);
    }

    @Override
    public UserDTO getUserByEmail(String email) {
        log.debug("Fetching user with email: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return mapToDTO(user);
    }

    @Override
    @Transactional
    public UserDTO toggleUserStatus(Long id) {
        log.info("Admin toggling status for user ID: {}", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        user.setIsActive(!Boolean.TRUE.equals(user.getIsActive()));
        User updated = userRepository.save(user);
        log.info("User '{}' (ID: {}) status set to: {}", updated.getEmail(), id, updated.getIsActive());
        return mapToDTO(updated);
    }

    @Override
    @Transactional
    public void deleteUser(Long id) {
        log.info("Admin deleting user ID: {}", id);
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("User", "id", id);
        }
        userRepository.deleteById(id);
        log.info("User ID: {} deleted successfully", id);
    }

    // ── DTO Mapping ──────────────────────────────────────────────────────────

    public UserDTO mapToDTO(User user) {
        return UserDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole() != null ? user.getRole().name() : "USER")
                .isActive(user.getIsActive())
                .createdAt(user.getCreatedAt())
                .totalApps(user.getDevelopedApps() != null ? user.getDevelopedApps().size() : 0)
                .totalReviews(user.getReviews() != null ? user.getReviews().size() : 0)
                .totalDownloads(user.getDownloads() != null ? user.getDownloads().size() : 0)
                .build();
    }
}
