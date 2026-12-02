package com.luminar.repository;


import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.luminar.entity.Appointment;
import com.luminar.entity.Mechanic;
import com.luminar.enums.AppointmentStatus;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByMechanic(Mechanic mechanic);

    List<Appointment> findByStatus(AppointmentStatus status);

    List<Appointment> findByAppointmentDate(LocalDate date);

    List<Appointment> findByMechanicAndAppointmentDateAndAppointmentTime(Mechanic mechanic, LocalDate date, java.time.LocalTime time);
}