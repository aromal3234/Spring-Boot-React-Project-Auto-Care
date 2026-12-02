package com.luminar.repository;


import org.springframework.data.jpa.repository.JpaRepository;
import com.luminar.entity.Vehicle;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
	Vehicle findByRegistrationNumber(String registrationNumber);
}