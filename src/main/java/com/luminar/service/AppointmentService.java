package com.luminar.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.luminar.dto.AppointmentRequest;
import com.luminar.dto.AppointmentResponse;
import com.luminar.dto.AppointmentStatusRequest;
import com.luminar.dto.UpdateRepairNotesRequest;
import com.luminar.entity.Appointment;
import com.luminar.entity.Customer;
import com.luminar.entity.Mechanic;
import com.luminar.entity.User;
import com.luminar.entity.Vehicle;
import com.luminar.enums.AppointmentStatus;
import com.luminar.enums.Role;
import com.luminar.repository.AppointmentRepository;
import com.luminar.repository.AppointmentServiceRepository;
import com.luminar.repository.CustomerRepository;
import com.luminar.repository.MechanicRepository;
import com.luminar.repository.ServiceRepository;
import com.luminar.repository.UserRepository;
import com.luminar.repository.VehicleRepository;
import com.luminar.repository.InvoiceRepository;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final CustomerRepository customerRepository;
    private final VehicleRepository vehicleRepository;
    private final MechanicRepository mechanicRepository;
    private final UserRepository userRepository;
    private final AppointmentServiceRepository appointmentServiceRepository;
    private final ServiceRepository serviceRepository;
    private final InvoiceService invoiceService;
    private final InvoiceRepository invoiceRepository;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            CustomerRepository customerRepository,
            VehicleRepository vehicleRepository,
            MechanicRepository mechanicRepository,
            UserRepository userRepository,
            AppointmentServiceRepository appointmentServiceRepository,
            ServiceRepository serviceRepository,
            InvoiceService invoiceService,
            InvoiceRepository invoiceRepository) {
        this.appointmentRepository = appointmentRepository;
        this.customerRepository = customerRepository;
        this.vehicleRepository = vehicleRepository;
        this.mechanicRepository = mechanicRepository;
        this.userRepository = userRepository;
        this.appointmentServiceRepository = appointmentServiceRepository;
        this.serviceRepository = serviceRepository;
        this.invoiceService = invoiceService;
        this.invoiceRepository = invoiceRepository;
    }

    public List<AppointmentResponse> getAllAppointments() {
        return appointmentRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public AppointmentResponse getAppointmentById(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));
        return toResponse(appointment);
    }

    @Transactional
    public AppointmentResponse createAppointment(AppointmentRequest request) {
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"));

        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() -> new IllegalArgumentException("Vehicle not found"));

        if (!vehicle.getCustomer().getCustomerId().equals(customer.getCustomerId())) {
            throw new IllegalArgumentException("Vehicle does not belong to the selected customer");
        }

        if (request.getMechanicId() != null) {
            Mechanic mechanic = mechanicRepository.findById(request.getMechanicId())
                    .orElseThrow(() -> new IllegalArgumentException("Mechanic not found"));
            validateMechanicAvailability(mechanic, request.getAppointmentDate(), request.getAppointmentTime());
        }

        Appointment appointment = new Appointment();
        appointment.setCustomer(customer);
        appointment.setVehicle(vehicle);
        appointment.setMechanic(request.getMechanicId() != null ? mechanicRepository.getById(request.getMechanicId()) : null);
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setAppointmentTime(request.getAppointmentTime());
        appointment.setProblemDescription(request.getProblemDescription());
        appointment.setRepairNotes(request.getRepairNotes());
        appointment.setStatus(AppointmentStatus.BOOKED);
        appointment.setCreatedAt(LocalDateTime.now());
        appointment.setUpdatedAt(LocalDateTime.now());

        Appointment savedAppointment = appointmentRepository.save(appointment);

        List<Long> selectedServiceIds = new ArrayList<>();
        if (request.getServiceIds() != null) {
            selectedServiceIds.addAll(request.getServiceIds());
        }
        if (request.getSelectedServiceIds() != null) {
            selectedServiceIds.addAll(request.getSelectedServiceIds());
        }

        if (!selectedServiceIds.isEmpty()) {
            for (Long serviceId : selectedServiceIds.stream().distinct().toList()) {
                com.luminar.entity.Service selectedService = serviceRepository.findById(serviceId)
                        .orElseThrow(() -> new IllegalArgumentException("Service not found: " + serviceId));

                if (!Boolean.TRUE.equals(selectedService.getIsActive())) {
                    throw new IllegalArgumentException("Cannot select inactive service: " + selectedService.getServiceName());
                }

                com.luminar.entity.AppointmentService appointmentService =
                        new com.luminar.entity.AppointmentService();
                appointmentService.setAppointment(savedAppointment);
                appointmentService.setService(selectedService);
                appointmentService.setQuantity(1);
                appointmentService.setUnitPrice(selectedService.getPrice());
                appointmentServiceRepository.save(appointmentService);
            }
        }

        return toResponse(savedAppointment);
    }

    @Transactional
    public AppointmentResponse assignMechanic(Long appointmentId, Long mechanicId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        Mechanic mechanic = mechanicRepository.findById(mechanicId)
                .orElseThrow(() -> new IllegalArgumentException("Mechanic not found"));

        validateMechanicAvailability(mechanic, appointment.getAppointmentDate(), appointment.getAppointmentTime());
        appointment.setMechanic(mechanic);
        appointment.setStatus(AppointmentStatus.CONFIRMED);
        appointment.setUpdatedAt(LocalDateTime.now());
        return toResponse(appointmentRepository.save(appointment));
    }

    @Transactional
    public AppointmentResponse updateStatus(Long appointmentId, AppointmentStatusRequest request) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        org.springframework.security.core.Authentication authentication =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isMechanic = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_MECHANIC"));

        if (isMechanic) {
            Mechanic mechanic = mechanicRepository.findByUserLoginId(authentication.getName())
                    .orElseThrow(() -> new IllegalArgumentException("Mechanic not found for current user"));

            if (appointment.getMechanic() == null
                    || !appointment.getMechanic().getMechanicId().equals(mechanic.getMechanicId())) {
                throw new IllegalArgumentException("You are not assigned to this appointment");
            }
        }

        validateStatusTransition(appointment.getStatus(), request.getStatus());
        appointment.setStatus(request.getStatus());
        appointment.setUpdatedAt(LocalDateTime.now());
        Appointment savedAppointment = appointmentRepository.save(appointment);
        generateInvoiceWhenCompleted(savedAppointment);
        return toResponse(savedAppointment);
    }

    @Transactional
    public AppointmentResponse updateRepairNotes(Long appointmentId, UpdateRepairNotesRequest request) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        org.springframework.security.core.Authentication authentication =
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        boolean isMechanic = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_MECHANIC"));

        if (isMechanic) {
            validateAssignedMechanic(appointment, authentication.getName());
        }

        appointment.setRepairNotes(request.getRepairNotes().trim());
        appointment.setUpdatedAt(LocalDateTime.now());
        return toResponse(appointmentRepository.save(appointment));
    }

    @Transactional
    public AppointmentResponse updateMyRepairNotes(Long appointmentId, UpdateRepairNotesRequest request) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        String loginId = org.springframework.security.core.context.SecurityContextHolder.getContext()
                .getAuthentication().getName();
        validateAssignedMechanic(appointment, loginId);

        appointment.setRepairNotes(request.getRepairNotes().trim());
        appointment.setUpdatedAt(LocalDateTime.now());
        return toResponse(appointmentRepository.save(appointment));
    }

    public List<AppointmentResponse> getAppointmentsByMechanic(Long mechanicId) {
        Mechanic mechanic = mechanicRepository.findById(mechanicId)
                .orElseThrow(() -> new IllegalArgumentException("Mechanic not found"));
        return appointmentRepository.findByMechanic(mechanic).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<AppointmentResponse> getMyAppointments() {
        String loginId = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        Mechanic mechanic = mechanicRepository.findByUserLoginId(loginId)
                .orElseThrow(() -> new IllegalArgumentException("Mechanic not found for current user"));
        return appointmentRepository.findByMechanic(mechanic).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public AppointmentResponse updateMyAppointmentStatus(Long appointmentId, AppointmentStatusRequest request) {
        String loginId = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        Mechanic mechanic = mechanicRepository.findByUserLoginId(loginId)
                .orElseThrow(() -> new IllegalArgumentException("Mechanic not found for current user"));

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        if (appointment.getMechanic() == null
                || !appointment.getMechanic().getMechanicId().equals(mechanic.getMechanicId())) {
            throw new IllegalArgumentException("You are not assigned to this appointment");
        }

        validateStatusTransition(appointment.getStatus(), request.getStatus());
        appointment.setStatus(request.getStatus());
        appointment.setUpdatedAt(LocalDateTime.now());
        Appointment savedAppointment = appointmentRepository.save(appointment);
        generateInvoiceWhenCompleted(savedAppointment);
        return toResponse(savedAppointment);
    }

    @Transactional
    public void deleteAppointment(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        invoiceRepository.deleteByAppointmentAppointmentId(id);
        invoiceRepository.flush();
        appointmentServiceRepository.deleteByAppointmentAppointmentId(id);
        appointmentServiceRepository.flush();
        appointmentRepository.delete(appointment);
    }

    private void validateMechanicAvailability(Mechanic mechanic, LocalDate date, LocalTime time) {
        List<Appointment> existingAppointments = appointmentRepository.findByMechanicAndAppointmentDateAndAppointmentTime(
                mechanic, date, time);

        if (!existingAppointments.isEmpty()) {
            throw new IllegalArgumentException("Mechanic is already assigned at this time slot");
        }
    }

    private void validateStatusTransition(AppointmentStatus current, AppointmentStatus next) {
        List<AppointmentStatus> validTransitions = new ArrayList<>();

        if (current == AppointmentStatus.BOOKED) {
            validTransitions = List.of(AppointmentStatus.CONFIRMED, AppointmentStatus.CANCELLED);
        } else if (current == AppointmentStatus.CONFIRMED) {
            validTransitions = List.of(AppointmentStatus.IN_PROGRESS, AppointmentStatus.CANCELLED);
        } else if (current == AppointmentStatus.IN_PROGRESS) {
            validTransitions = List.of(AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED);
        } else if (current == AppointmentStatus.COMPLETED || current == AppointmentStatus.CANCELLED) {
            throw new IllegalArgumentException("Status cannot be updated from final state");
        }

        if (!validTransitions.contains(next)) {
            throw new IllegalArgumentException("Invalid status transition from " + current + " to " + next);
        }
    }

    private AppointmentResponse toResponse(Appointment appointment) {
        AppointmentResponse response = new AppointmentResponse();
        response.setAppointmentId(appointment.getAppointmentId());
        response.setCustomerId(appointment.getCustomer() != null ? appointment.getCustomer().getCustomerId() : null);
        response.setCustomerName(appointment.getCustomer() != null ? appointment.getCustomer().getCustomerName() : null);
        response.setVehicleId(appointment.getVehicle() != null ? appointment.getVehicle().getVehicleId() : null);
        response.setRegistrationNumber(appointment.getVehicle() != null ? appointment.getVehicle().getRegistrationNumber() : null);
        response.setMechanicId(appointment.getMechanic() != null ? appointment.getMechanic().getMechanicId() : null);
        response.setMechanicName(appointment.getMechanic() != null ? appointment.getMechanic().getMechanicName() : null);
        response.setAppointmentDate(appointment.getAppointmentDate());
        response.setAppointmentTime(appointment.getAppointmentTime());
        response.setProblemDescription(appointment.getProblemDescription());
        response.setRepairNotes(appointment.getRepairNotes());
        response.setStatus(appointment.getStatus());
        response.setCreatedAt(appointment.getCreatedAt());
        response.setUpdatedAt(appointment.getUpdatedAt());

        List<AppointmentResponse.ServiceDetail> selectedServices =
                appointmentServiceRepository.findByAppointmentAppointmentId(appointment.getAppointmentId()).stream()
                        .map(item -> {
                            AppointmentResponse.ServiceDetail detail = new AppointmentResponse.ServiceDetail();
                            detail.setServiceId(item.getService().getServiceId());
                            detail.setServiceName(item.getService().getServiceName());
                            detail.setServiceCost(item.getUnitPrice().doubleValue());
                            return detail;
                        })
                        .collect(Collectors.toList());
        response.setSelectedServices(selectedServices);

        return response;
    }

    private void validateAssignedMechanic(Appointment appointment, String loginId) {
        Mechanic mechanic = mechanicRepository.findByUserLoginId(loginId)
                .orElseThrow(() -> new IllegalArgumentException("Mechanic not found for current user"));

        if (appointment.getMechanic() == null
                || !appointment.getMechanic().getMechanicId().equals(mechanic.getMechanicId())) {
            throw new IllegalArgumentException("You are not assigned to this appointment");
        }
    }

    private void generateInvoiceWhenCompleted(Appointment appointment) {
        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            invoiceService.generateInvoice(appointment.getAppointmentId());
        }
    }
}