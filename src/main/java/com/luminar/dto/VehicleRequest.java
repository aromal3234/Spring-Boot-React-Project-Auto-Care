package com.luminar.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.luminar.enums.FuelType;
import com.luminar.enums.VehicleType;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class VehicleRequest {

    @JsonProperty("customer_id")
    @JsonAlias({"customerId"})
    @NotNull(message = "Customer ID is required")
    private Long customerId;

    @JsonProperty("registration_number")
    @JsonAlias({"registrationNumber"})
    @NotBlank(message = "Registration number is required")
    @Pattern(regexp = "^[A-Za-z0-9\\- ]{3,20}$", message = "Invalid registration number")
    private String registrationNumber;

    @JsonProperty("brand")
    @JsonAlias({"brand"})
    @NotBlank(message = "Brand is required")
    private String brand;

    @JsonProperty("model")
    @JsonAlias({"model"})
    @NotBlank(message = "Model is required")
    private String model;

    @JsonProperty("vehicle_type")
    @JsonAlias({"vehicleType"})
    @NotNull(message = "Vehicle type is required")
    private VehicleType vehicleType;

    @JsonProperty("manufacturing_year")
    @JsonAlias({"manufacturingYear"})
    @NotNull(message = "Manufacturing year is required")
    @Min(value = 1990, message = "Manufacturing year must be at least 1990")
    private Integer manufacturingYear;

    @JsonProperty("fuel_type")
    @JsonAlias({"fuelType"})
    @NotNull(message = "Fuel type is required")
    private FuelType fuelType;

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public VehicleType getVehicleType() {
        return vehicleType;
    }

    public void setVehicleType(VehicleType vehicleType) {
        this.vehicleType = vehicleType;
    }

    public Integer getManufacturingYear() {
        return manufacturingYear;
    }

    public void setManufacturingYear(Integer manufacturingYear) {
        this.manufacturingYear = manufacturingYear;
    }

    public FuelType getFuelType() {
        return fuelType;
    }

    public void setFuelType(FuelType fuelType) {
        this.fuelType = fuelType;
    }
}