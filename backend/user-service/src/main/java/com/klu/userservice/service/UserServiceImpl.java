package com.klu.userservice.service;

import com.klu.userservice.dto.*;
import com.klu.userservice.entity.Role;
import com.klu.userservice.entity.User;
import com.klu.userservice.exception.InvalidCredentialsException;
import com.klu.userservice.exception.ResourceNotFoundException;
import com.klu.userservice.exception.UserAlreadyExistsException;
import com.klu.userservice.repository.UserRepository;
import com.klu.userservice.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Override
    public UserResponse register(RegisterRequest request) {
        String effectiveName = request.getName();
        if (effectiveName == null || effectiveName.trim().isEmpty()) {
            effectiveName = "Trio Member";
        }

        String email = request.getEmail() != null ? request.getEmail().toLowerCase().trim() : "";
        if (userRepository.existsByEmail(email)) {
            throw new UserAlreadyExistsException("User with email " + email + " already exists");
        }

        User user = new User();
        user.setName(effectiveName);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.USER);
        user.setPhone(request.getPhone());
        user.setEnabled(true);

        User saved = userRepository.save(user);
        return mapToResponse(saved);
    }

    @Override
    public LoginResponse registerAndAuthenticate(RegisterRequest request) {
        UserResponse created = register(request);
        String normalizedRole = Role.normalizeRole(created.getRole());
        String token = jwtService.generateToken(created.getId(), created.getEmail(), normalizedRole);
        return new LoginResponse(token, created.getId(), created.getName(), created.getEmail(), normalizedRole, created.getPhone());
    }

    @Override
    public LoginResponse login(LoginRequest request) {
        String email = request.getEmail() != null ? request.getEmail().toLowerCase().trim() : "";
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        if (!user.isEnabled()) {
            throw new InvalidCredentialsException("Account is disabled");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        String normalizedRole = Role.normalizeRole(user.getRole());
        String token = jwtService.generateToken(user.getId(), user.getEmail(), normalizedRole);

        return new LoginResponse(token, user.getId(), user.getName(), user.getEmail(), normalizedRole, user.getPhone(), user.getTheaterId());
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUserByEmail(String email) {
        String cleanEmail = email != null ? email.toLowerCase().trim() : "";
        User user = userRepository.findByEmail(cleanEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return mapToResponse(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return mapToResponse(user);
    }

    @Override
    public UserResponse createManager(ManagerRequest request) {
        String email = request.getEmail() != null ? request.getEmail().toLowerCase().trim() : "";
        if (userRepository.existsByEmail(email)) {
            throw new UserAlreadyExistsException("User with email " + email + " already exists");
        }

        User manager = new User();
        manager.setName(request.getName());
        manager.setEmail(email);
        manager.setPassword(passwordEncoder.encode(request.getPassword()));
        manager.setRole(Role.MANAGER);
        manager.setPhone(request.getPhone());
        manager.setTheaterId(request.getTheaterId());
        manager.setEnabled(true);

        User saved = userRepository.save(manager);
        return mapToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getAllManagers() {
        return userRepository.findManagers().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public UserResponse updateUser(Long id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        if (request.getName() != null && !request.getName().isBlank()) {
            user.setName(request.getName());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        if (request.getEnabled() != null) {
            user.setEnabled(request.getEnabled());
        }
        if (request.getTheaterId() != null) {
            user.setTheaterId(request.getTheaterId());
        }

        User updated = userRepository.save(user);
        return mapToResponse(updated);
    }

    @Override
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        userRepository.delete(user);
    }

    @Override
    @Transactional
    public UserResponse assignTheater(Long id, Long theaterId) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        user.setTheaterId(theaterId);
        if (theaterId != null) {
            user.setRole(Role.MANAGER);
        }
        User updated = userRepository.save(user);
        return mapToResponse(updated);
    }

    private UserResponse mapToResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                Role.normalizeRole(user.getRole()),
                user.getPhone(),
                user.getTheaterId(),
                user.isEnabled(),
                user.getCreatedAt()
        );
    }
}
