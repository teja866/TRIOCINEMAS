package com.klu.userservice.dto;

public class LoginResponse {

    private String token;
    private String type = "Bearer";
    private Long id;
    private String name;
    private String fullName;
    private String email;
    private String role;
    private String phone;
    private Long theaterId;

    public LoginResponse() {
    }

    public LoginResponse(String token, Long id, String name, String email, String role) {
        this.token = token;
        this.id = id;
        this.name = name;
        this.fullName = name;
        this.email = email;
        this.role = role;
    }

    public LoginResponse(String token, Long id, String name, String email, String role, String phone) {
        this.token = token;
        this.id = id;
        this.name = name;
        this.fullName = name;
        this.email = email;
        this.role = role;
        this.phone = phone;
    }

    public LoginResponse(String token, Long id, String name, String email, String role, String phone, Long theaterId) {
        this.token = token;
        this.id = id;
        this.name = name;
        this.fullName = name;
        this.email = email;
        this.role = role;
        this.phone = phone;
        this.theaterId = theaterId;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
        if (this.fullName == null) {
            this.fullName = name;
        }
    }

    public String getFullName() {
        return fullName != null ? fullName : name;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
        if (this.name == null) {
            this.name = fullName;
        }
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public Long getTheaterId() {
        return theaterId;
    }

    public void setTheaterId(Long theaterId) {
        this.theaterId = theaterId;
    }
}
