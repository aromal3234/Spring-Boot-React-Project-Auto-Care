package com.luminar.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class CreateMechanicRequest {

    @NotBlank(message = "Mechanic name is required")
    private String mechanicName;

    @NotBlank(message = "Login ID is required")
    @Size(min = 4, max = 50, message = "Login ID must be between 4 and 50 characters")
    private String loginId;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Temporary password must be at least 8 characters")
    private String temporaryPassword;

    @NotBlank(message = "Phone is required")
    @Pattern(regexp = "^[0-9+()\\- ]{7,20}$", message = "Invalid phone format")
    private String phone;

    @NotBlank(message = "Specialization is required")
    private String specialization;

    @NotNull(message = "Experience years is required")
    private Integer experienceYears;

    @Email(message = "Valid email required")
    @NotBlank(message = "Email is required")
    private String email;

    public String getMechanicName() {
        return mechanicName;
    }

    public void setMechanicName(String mechanicName) {
        this.mechanicName = mechanicName;
    }

    public String getLoginId() {
        return loginId;
    }

    public void setLoginId(String loginId) {
        this.loginId = loginId;
    }

    public String getTemporaryPassword() {
        return temporaryPassword;
    }

    public void setTemporaryPassword(String temporaryPassword) {
        this.temporaryPassword = temporaryPassword;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getSpecialization() {
        return specialization;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }

    public Integer getExperienceYears() {
        return experienceYears;
    }

    public void setExperienceYears(Integer experienceYears) {
        this.experienceYears = experienceYears;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}