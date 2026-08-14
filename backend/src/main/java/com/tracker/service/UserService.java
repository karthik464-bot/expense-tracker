package com.tracker.service;

import com.tracker.entity.User;
import com.tracker.exception.ResourceNotFoundException;
import com.tracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public Map<String, Object> registerUser(User user) {
        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            throw new IllegalArgumentException("Username already exists. Choose another.");
        }

        // Ensure default role and active status
        user.setRole("USER");
        user.setActive(true);

        User savedUser = userRepository.save(user);

        // Safe Response payload excluding password
        Map<String, Object> response = new HashMap<>();
        response.put("id", savedUser.getId());
        response.put("username", savedUser.getUsername());
        response.put("role", savedUser.getRole());
        response.put("active", savedUser.getActive());

        return response;
    }

    public Map<String, Object> login(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("Invalid username or password!"));

        if (!user.getPassword().equals(password)) {
            throw new IllegalArgumentException("Invalid username or password!");
        }

        if (Boolean.FALSE.equals(user.getActive())) {
            throw new IllegalStateException("Your account is deactivated. Contact an Admin.");
        }

        // Return user payload with explicit 'id'
        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("username", user.getUsername());
        response.put("role", user.getRole());
        response.put("active", user.getActive());

        return response;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User toggleUserStatus(Long targetUserId, Long adminId) {
        if (adminId != null && targetUserId.equals(adminId)) {
            throw new IllegalArgumentException("You cannot deactivate your own admin account.");
        }

        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + targetUserId));

        user.setActive(!Boolean.TRUE.equals(user.getActive()));
        return userRepository.save(user);
    }

    public void deleteUser(Long targetUserId, Long adminId) {
        if (adminId != null && targetUserId.equals(adminId)) {
            throw new IllegalArgumentException("You cannot delete your own admin account.");
        }

        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + targetUserId));

        userRepository.delete(user);
    }
}