package com.luminar.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.luminar.dto.CreateMechanicRequest;
import com.luminar.dto.MechanicResponse;
import com.luminar.dto.MechanicUpdateRequest;
import com.luminar.entity.Mechanic;
import com.luminar.service.MechanicAccountService;
import com.luminar.service.MechanicService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
public class MechanicController {

    @Autowired
    private MechanicAccountService mechanicAccountService;

    @Autowired
    private MechanicService mechanicService;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/mechanics")
    public ResponseEntity<Mechanic> createMechanic(@Valid @RequestBody CreateMechanicRequest request) {
        Mechanic mechanic = mechanicAccountService.createMechanic(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(mechanic);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/mechanics")
    public ResponseEntity<List<MechanicResponse>> getAllMechanics() {
        return ResponseEntity.ok(mechanicService.getAllMechanics());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/mechanics/{id}")
    public ResponseEntity<MechanicResponse> getMechanicById(@PathVariable Long id) {
        return ResponseEntity.ok(mechanicService.getMechanicById(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/mechanics/{id}")
    public ResponseEntity<MechanicResponse> updateMechanic(@PathVariable Long id,
            @Valid @RequestBody MechanicUpdateRequest request) {
        return ResponseEntity.ok(mechanicService.updateMechanic(id, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/mechanics/{id}/deactivate")
    public ResponseEntity<String> deactivateMechanic(@PathVariable Long id) {
        mechanicService.deactivateMechanic(id);
        return ResponseEntity.ok("Mechanic deactivated successfully");
    }
}