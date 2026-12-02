package com.luminar.service;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.luminar.dto.CreateMechanicRequest;
import com.luminar.entity.Mechanic;
import com.luminar.entity.User;
import com.luminar.enums.MechanicStatus;
import com.luminar.enums.Role;
import com.luminar.repository.MechanicRepository;
import com.luminar.repository.UserRepository;

@Service
public class MechanicAccountService {

    private final UserRepository userRepository;
    private final MechanicRepository mechanicRepository;
    private final PasswordEncoder passwordEncoder;

    public MechanicAccountService(
            UserRepository userRepository,
            MechanicRepository mechanicRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.mechanicRepository = mechanicRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Mechanic createMechanic(CreateMechanicRequest request) {
        if (userRepository.existsByLoginId(request.getLoginId())) {
            throw new IllegalArgumentException("Login ID already exists");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        User user = new User();
        user.setLoginId(request.getLoginId());
        user.setName(request.getMechanicName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getTemporaryPassword()));
        user.setRole(Role.MECHANIC);
        user.setIsActive(true);
        user.setMustChangePassword(true);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        user = userRepository.save(user);

        Mechanic mechanic = new Mechanic();
        mechanic.setUser(user);
        mechanic.setMechanicName(request.getMechanicName());
        mechanic.setPhone(request.getPhone());
        mechanic.setSpecialization(request.getSpecialization());
        mechanic.setExperienceYears(request.getExperienceYears());
        mechanic.setAvailabilityStatus(MechanicStatus.AVAILABLE);
        mechanic.setJoiningDate(LocalDate.now());
        mechanic.setCreatedAt(LocalDateTime.now());

        return mechanicRepository.save(mechanic);
    }
}
