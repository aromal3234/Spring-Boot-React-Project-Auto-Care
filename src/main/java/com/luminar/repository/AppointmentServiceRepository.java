package com.luminar.repository;


import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.luminar.entity.AppointmentService;

public interface AppointmentServiceRepository
        extends JpaRepository<AppointmentService, Long> {

    List<AppointmentService> findByAppointmentAppointmentId(Long appointmentId);

    void deleteByAppointmentAppointmentId(Long appointmentId);

}