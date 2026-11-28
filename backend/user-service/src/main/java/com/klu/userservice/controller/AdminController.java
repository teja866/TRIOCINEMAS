package com.klu.userservice.controller;

import com.klu.userservice.dto.ManagerRequest;
import com.klu.userservice.dto.UserResponse;
import com.klu.userservice.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Operations", description = "Endpoints restricted strictly to System Administrators")
public class AdminController {

    private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/users")
    @Operation(summary = "Display all registered users (Admin only)")
    public ResponseEntity<List<UserResponse> > getAllUsers() {
        List<UserResponse> users = userService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/managers")
    @Operation(summary = "Display all theater managers (Admin only)")
    public ResponseEntity<List<UserResponse>> getAllManagers() {
        List<UserResponse> managers = userService.getAllManagers();
        return ResponseEntity.ok(managers);
    }

    @PostMapping("/managers")
    @Operation(summary = "Create and provision a new manager account (Admin only)")
    public ResponseEntity<UserResponse> createManager(@Valid @RequestBody ManagerRequest request) {
        UserResponse manager = userService.createManager(request);
        return new ResponseEntity<>(manager, HttpStatus.CREATED);
    }

    @PutMapping("/managers/{id}/assign-theater")
    @Operation(summary = "Assign a manager to a specific theater (Admin only)")
    public ResponseEntity<UserResponse> assignTheater(@PathVariable Long id, @RequestBody java.util.Map<String, Object> payload) {
        Object rawId = payload.get("theaterId") != null ? payload.get("theaterId") : payload.get("cinemaId");
        Long theaterId = rawId != null ? Long.valueOf(rawId.toString()) : null;
        UserResponse updated = userService.assignTheater(id, theaterId);
        return ResponseEntity.ok(updated);
    }
}
