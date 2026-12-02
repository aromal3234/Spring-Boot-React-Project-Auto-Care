package com.luminar.dto;

import java.time.LocalDate;

import com.luminar.enums.MechanicStatus;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class MechanicUpdateRequest {

    @NotBlank(message = "Mechanic name is required")
    private String mechanicName;

    @NotBlank(message = "Phone is required")
    @Pattern(regexp = "^[0-9+()\\- ]{7,20}$", message = "Invalid phone format")
    private String phone;

    @NotBlank(message = "Specialization is required")
    private String specialization;

    @NotNull(message = "Experience years is required")
    private Integer experienceYears;

    private MechanicStatus availabilityStatus;
    private LocalDate joiningDate;

    public String getMechanicName() {
        return mechanicName;
    }

    public void setMechanicName(String mechanicName) {
        this.mechanicName = mechanicName;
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

    public MechanicStatus getAvailabilityStatus() {
        return availabilityStatus;
    }

    public void setAvailabilityStatus(MechanicStatus availabilityStatus) {
        this.availabilityStatus = availabilityStatus;
    }

    public LocalDate getJoiningDate() {
        return joiningDate;
    }

    public void setJoiningDate(LocalDate joiningDate) {
        this.joiningDate = joiningDate;
    }
}
