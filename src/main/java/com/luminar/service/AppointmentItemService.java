package com.luminar.service;


import java.util.List;

import org.springframework.stereotype.Service;

import com.luminar.entity.AppointmentService;
import com.luminar.repository.AppointmentServiceRepository;

@Service
public class AppointmentItemService {

    private final AppointmentServiceRepository repository;

    public AppointmentItemService(
            AppointmentServiceRepository repository) {
        this.repository = repository;
    }

    public AppointmentService addAppointmentService(
            AppointmentService appointmentService) {
        return repository.save(appointmentService);
    }

    public List<AppointmentService> getAllAppointmentServices() {
        return repository.findAll();
    }

    public AppointmentService getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Appointment service not found"));
    }

    public void deleteAppointmentService(Long id) {
        AppointmentService item = getById(id);
        repository.delete(item);
    }
}