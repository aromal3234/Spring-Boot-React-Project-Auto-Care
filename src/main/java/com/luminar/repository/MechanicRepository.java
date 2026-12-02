package com.luminar.repository;


import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.luminar.entity.Mechanic;

public interface MechanicRepository extends JpaRepository<Mechanic, Long> {

    Optional<Mechanic> findByUserLoginId(String loginId);

    List<Mechanic> findByAvailabilityStatus(com.luminar.enums.MechanicStatus status);
}