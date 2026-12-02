package com.luminar.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.luminar.dto.MechanicResponse;
import com.luminar.dto.MechanicUpdateRequest;
import com.luminar.entity.Mechanic;
import com.luminar.entity.User;
import com.luminar.repository.MechanicRepository;
import com.luminar.repository.UserRepository;

@Service
public class MechanicService {

    private final MechanicRepository mechanicRepository;
    private final UserRepository userRepository;

    public MechanicService(MechanicRepository mechanicRepository, UserRepository userRepository) {
        this.mechanicRepository = mechanicRepository;
        this.userRepository = userRepository;
    }

    public List<MechanicResponse> getAllMechanics() {
        return mechanicRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public MechanicResponse getMechanicById(Long id) {
        Mechanic mechanic = mechanicRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Mechanic not found"));
        return toResponse(mechanic);
    }

    @Transactional
    public MechanicResponse updateMechanic(Long id, MechanicUpdateRequest request) {
        Mechanic mechanic = mechanicRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Mechanic not found"));

        mechanic.setMechanicName(request.getMechanicName());
        mechanic.setPhone(request.getPhone());
        mechanic.setSpecialization(request.getSpecialization());
        mechanic.setExperienceYears(request.getExperienceYears());

        if (request.getAvailabilityStatus() != null) {
            mechanic.setAvailabilityStatus(request.getAvailabilityStatus());
        }

        if (request.getJoiningDate() != null) {
            mechanic.setJoiningDate(request.getJoiningDate());
        }

        User user = mechanic.getUser();
        if (user != null) {
            user.setName(request.getMechanicName());
            userRepository.save(user);
        }

        Mechanic saved = mechanicRepository.save(mechanic);
        return toResponse(saved);
    }

    @Transactional
    public void deactivateMechanic(Long id) {
        Mechanic mechanic = mechanicRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Mechanic not found"));

        User user = mechanic.getUser();
        if (user != null) {
            user.setIsActive(false);
            userRepository.save(user);
        }
    }

    private MechanicResponse toResponse(Mechanic mechanic) {
        MechanicResponse response = new MechanicResponse();
        response.setMechanicId(mechanic.getMechanicId());
        response.setUserId(mechanic.getUser() != null ? mechanic.getUser().getUserId() : null);
        response.setLoginId(mechanic.getUser() != null ? mechanic.getUser().getLoginId() : null);
        response.setMechanicName(mechanic.getMechanicName());
        response.setPhone(mechanic.getPhone());
        response.setSpecialization(mechanic.getSpecialization());
        response.setExperienceYears(mechanic.getExperienceYears());
        response.setAvailabilityStatus(mechanic.getAvailabilityStatus());
        response.setJoiningDate(mechanic.getJoiningDate());
        response.setEmail(mechanic.getUser() != null ? mechanic.getUser().getEmail() : null);
        return response;
    }
}