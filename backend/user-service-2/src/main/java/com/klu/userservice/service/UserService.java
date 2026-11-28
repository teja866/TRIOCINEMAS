package com.klu.userservice.service;

import com.klu.userservice.dto.*;

import java.util.List;

public interface UserService {

    UserResponse register(RegisterRequest request);

    LoginResponse registerAndAuthenticate(RegisterRequest request);

    LoginResponse login(LoginRequest request);

    UserResponse getUserByEmail(String email);

    List<UserResponse> getAllUsers();

    UserResponse getUserById(Long id);

    UserResponse createManager(ManagerRequest request);

    List<UserResponse> getAllManagers();

    UserResponse updateUser(Long id, UpdateUserRequest request);

    UserResponse assignTheater(Long id, Long theaterId);

    void deleteUser(Long id);
}
