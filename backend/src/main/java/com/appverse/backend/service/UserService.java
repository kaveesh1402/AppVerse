package com.appverse.backend.service;

import com.appverse.backend.dto.UserDTO;

import java.util.List;

/**
 * Service interface for user management operations.
 */
public interface UserService {

    /** Get all users (admin) */
    List<UserDTO> getAllUsers();

    /** Get user by ID */
    UserDTO getUserById(Long id);

    /** Get user by email */
    UserDTO getUserByEmail(String email);

    /** Toggle user active/inactive status (admin) */
    UserDTO toggleUserStatus(Long id);

    /** Delete a user account (admin) */
    void deleteUser(Long id);
}
