package com.luminar.dto;

import com.luminar.enums.Role;

public class LoginResponse {

    private String token;
    private String loginId;
    private String name;
    private Role role;
    private boolean mustChangePassword;

    public LoginResponse() {
    }

    public LoginResponse(String token, String loginId, String name, Role role, boolean mustChangePassword) {
        this.token = token;
        this.loginId = loginId;
        this.name = name;
        this.role = role;
        this.mustChangePassword = mustChangePassword;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getLoginId() {
        return loginId;
    }

    public void setLoginId(String loginId) {
        this.loginId = loginId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public boolean isMustChangePassword() {
        return mustChangePassword;
    }

    public void setMustChangePassword(boolean mustChangePassword) {
        this.mustChangePassword = mustChangePassword;
    }
}
