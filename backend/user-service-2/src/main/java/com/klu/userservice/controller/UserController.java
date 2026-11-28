package com.klu.userservice.controller;

import com.klu.userservice.dto.RegisterRequest;
import com.klu.userservice.dto.UpdateUserRequest;
import com.klu.userservice.dto.UserResponse;
import com.klu.userservice.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User Operations", description = "Endpoints for user registration and self-management")
public class UserController {

    private final UserService userService;

    @org.springframework.beans.factory.annotation.Value("${server.port:8001}")
    private String serverPort;

    @org.springframework.beans.factory.annotation.Value("${spring.application.name:USER-SERVICE}")
    private String serviceName;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/instance")
    @Operation(summary = "Get instance details for load balancing verification")
    public ResponseEntity<java.util.Map<String, String>> getInstanceDetails() {
        java.util.Map<String, String> response = new java.util.LinkedHashMap<>();
        response.put("service", serviceName);
        response.put("port", serverPort);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")
    @Operation(summary = "Register a new standard user (Role: USER)")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest request) {
        UserResponse response = userService.register(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER', 'MANAGER')")
    @Operation(summary = "Get user details by ID")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long id) {
        UserResponse response = userService.getUserById(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    @Operation(summary = "Update user details")
    public ResponseEntity<UserResponse> updateUser(@PathVariable Long id, @RequestBody UpdateUserRequest request) {
        UserResponse response = userService.updateUser(id, request);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/assign-cinema")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Assign cinema to user")
    public ResponseEntity<UserResponse> assignCinema(@PathVariable Long id, @RequestBody java.util.Map<String, Object> payload) {
        Object rawId = payload.get("cinemaId") != null ? payload.get("cinemaId") : payload.get("theaterId");
        Long theaterId = rawId != null ? Long.valueOf(rawId.toString()) : null;
        UserResponse response = userService.assignTheater(id, theaterId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete user by ID (Admin only)")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}
