package com.luminar.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.luminar.dto.AppointmentRequest;
import com.luminar.dto.AppointmentResponse;
import com.luminar.dto.AppointmentStatusRequest;
import com.luminar.dto.UpdateRepairNotesRequest;
import com.luminar.service.AppointmentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
public class AppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/appointments")
    public ResponseEntity<AppointmentResponse> createAppointment(@Valid @RequestBody AppointmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(appointmentService.createAppointment(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/appointments")
    public ResponseEntity<List<AppointmentResponse>> getAllAppointments() {
        return ResponseEntity.ok(appointmentService.getAllAppointments());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/appointments/{id}")
    public ResponseEntity<AppointmentResponse> getAppointmentById(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getAppointmentById(id));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/appointments/{id}/assign-mechanic")
    public ResponseEntity<AppointmentResponse> assignMechanic(@PathVariable Long id,
            @RequestBody AppointmentRequest request) {
        return ResponseEntity.ok(appointmentService.assignMechanic(id, request.getMechanicId()));
    }

    @PreAuthorize("hasAnyRole('ADMIN','MECHANIC')")
    @PatchMapping("/appointments/{id}/status")
    public ResponseEntity<AppointmentResponse> updateAppointmentStatus(@PathVariable Long id,
            @Valid @RequestBody AppointmentStatusRequest request) {
        return ResponseEntity.ok(appointmentService.updateStatus(id, request));
    }

    @PreAuthorize("hasAnyRole('ADMIN','MECHANIC')")
    @PatchMapping("/appointments/{id}/notes")
    public ResponseEntity<AppointmentResponse> updateRepairNotes(@PathVariable Long id,
            @Valid @RequestBody UpdateRepairNotesRequest request) {
        return ResponseEntity.ok(appointmentService.updateRepairNotes(id, request));
    }

    @PreAuthorize("hasRole('MECHANIC')")
    @GetMapping("/mechanic/appointments")
    public ResponseEntity<List<AppointmentResponse>> getMechanicAppointments() {
        return ResponseEntity.ok(appointmentService.getMyAppointments());
    }

    @PreAuthorize("hasRole('MECHANIC')")
    @PatchMapping("/mechanic/appointments/{id}/status")
    public ResponseEntity<AppointmentResponse> updateMyAppointmentStatus(@PathVariable Long id,
            @Valid @RequestBody AppointmentStatusRequest request) {
        return ResponseEntity.ok(appointmentService.updateMyAppointmentStatus(id, request));
    }

    @PreAuthorize("hasRole('MECHANIC')")
    @PatchMapping("/mechanic/appointments/{id}/notes")
    public ResponseEntity<AppointmentResponse> updateMyRepairNotes(@PathVariable Long id,
            @Valid @RequestBody UpdateRepairNotesRequest request) {
        return ResponseEntity.ok(appointmentService.updateMyRepairNotes(id, request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/appointments/{id}")
    public ResponseEntity<Void> deleteAppointment(@PathVariable Long id) {
        appointmentService.deleteAppointment(id);
        return ResponseEntity.noContent().build();
    }
}