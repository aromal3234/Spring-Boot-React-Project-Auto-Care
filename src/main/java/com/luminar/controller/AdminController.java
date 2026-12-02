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

import com.luminar.dto.AdminDashboardResponse;
import com.luminar.dto.CreateMechanicRequest;
import com.luminar.dto.CustomerRequest;
import com.luminar.dto.CustomerResponse;
import com.luminar.dto.MechanicResponse;
import com.luminar.dto.MechanicUpdateRequest;
import com.luminar.entity.Mechanic;
import com.luminar.service.CustomerService;
import com.luminar.service.MechanicAccountService;
import com.luminar.service.MechanicService;
import com.luminar.service.AdminDashboardService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private CustomerService customerService;

    @Autowired
    private MechanicAccountService mechanicAccountService;

    @Autowired
    private MechanicService mechanicService;

    @Autowired
    private AdminDashboardService adminDashboardService;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/customers")
    public ResponseEntity<CustomerResponse> createCustomer(@Valid @RequestBody CustomerRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(customerService.createCustomer(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/customers")
    public ResponseEntity<List<CustomerResponse>> getAllCustomers() {
        return ResponseEntity.ok(customerService.getAllCustomers());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/customers/{id}")
    public ResponseEntity<CustomerResponse> getCustomerById(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomerById(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/customers/{id}")
    public ResponseEntity<CustomerResponse> updateCustomer(@PathVariable Long id,
            @Valid @RequestBody CustomerRequest request) {
        return ResponseEntity.ok(customerService.updateCustomer(id, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/customers/{id}/deactivate")
    public ResponseEntity<String> deactivateCustomer(@PathVariable Long id) {
        customerService.deactivateCustomer(id);
        return ResponseEntity.ok("Customer deactivated successfully");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/mechanics")
    public ResponseEntity<Mechanic> createMechanic(@Valid @RequestBody CreateMechanicRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(mechanicAccountService.createMechanic(request));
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

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getDashboard() {
        return ResponseEntity.ok(adminDashboardService.getDashboard());
    }
}