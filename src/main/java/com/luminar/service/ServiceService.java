package com.luminar.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.luminar.dto.ServiceRequest;
import com.luminar.dto.ServiceResponse;
import com.luminar.repository.ServiceRepository;

import jakarta.annotation.PostConstruct;

@org.springframework.stereotype.Service
public class ServiceService {

    private final ServiceRepository serviceRepository;

    public ServiceService(ServiceRepository serviceRepository) {
        this.serviceRepository = serviceRepository;
    }

    @PostConstruct
    public void seedDefaultServices() {
        createDefaultService("Oil Change", "Engine oil and oil filter replacement", new BigDecimal("1500.00"), 60);
        createDefaultService("General Service", "Complete vehicle inspection and routine maintenance", new BigDecimal("2500.00"), 120);
        createDefaultService("Brake Inspection", "Brake pads, discs and brake fluid inspection", new BigDecimal("1000.00"), 45);
        createDefaultService("AC Service", "Air-conditioning system inspection and cleaning", new BigDecimal("1800.00"), 90);
        createDefaultService("Wheel Alignment", "Wheel alignment and balancing check", new BigDecimal("1200.00"), 60);
    }

    private void createDefaultService(String name, String description, BigDecimal price, Integer duration) {
        if (serviceRepository.findByServiceName(name).isPresent()) {
            return;
        }

        com.luminar.entity.Service service = new com.luminar.entity.Service();
        service.setServiceName(name);
        service.setDescription(description);
        service.setPrice(price);
        service.setEstimatedDuration(duration);
        service.setIsActive(true);
        service.setCreatedAt(LocalDateTime.now());
        serviceRepository.save(service);
    }

    public List<ServiceResponse> getAllServices() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        boolean isAdmin = authentication != null && authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"));

        List<com.luminar.entity.Service> services = isAdmin
                ? serviceRepository.findAll()
                : serviceRepository.findByIsActiveTrue();

        return services.stream().map(this::toResponse).collect(Collectors.toList());
    }

    public ServiceResponse getServiceById(Long id) {
        com.luminar.entity.Service service = serviceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Service not found"));
        return toResponse(service);
    }

    public ServiceResponse createService(ServiceRequest request) {
        if (serviceRepository.findByServiceName(request.getServiceName()).isPresent()) {
            throw new IllegalArgumentException("Service name already exists");
        }

        com.luminar.entity.Service service = new com.luminar.entity.Service();
        service.setServiceName(request.getServiceName());
        service.setDescription(request.getDescription());
        service.setPrice(request.getPrice());
        service.setEstimatedDuration(request.getEstimatedDuration());
        service.setIsActive(Boolean.TRUE.equals(request.getIsActive()));
        service.setCreatedAt(LocalDateTime.now());

        com.luminar.entity.Service saved = serviceRepository.save(service);
        return toResponse(saved);
    }

    public ServiceResponse updateService(Long id, ServiceRequest request) {
        com.luminar.entity.Service service = serviceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Service not found"));

        serviceRepository.findByServiceName(request.getServiceName())
                .filter(existing -> !existing.getServiceId().equals(id))
                .ifPresent(existing -> {
                    throw new IllegalArgumentException("Service name already exists");
                });

        service.setServiceName(request.getServiceName());
        service.setDescription(request.getDescription());
        service.setPrice(request.getPrice());
        service.setEstimatedDuration(request.getEstimatedDuration());
        service.setIsActive(Boolean.TRUE.equals(request.getIsActive()));

        com.luminar.entity.Service saved = serviceRepository.save(service);
        return toResponse(saved);
    }

    public void deactivateService(Long id) {
        com.luminar.entity.Service service = serviceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Service not found"));
        service.setIsActive(false);
        serviceRepository.save(service);
    }

    private ServiceResponse toResponse(com.luminar.entity.Service service) {
        ServiceResponse response = new ServiceResponse();
        response.setServiceId(service.getServiceId());
        response.setServiceName(service.getServiceName());
        response.setDescription(service.getDescription());
        response.setPrice(service.getPrice());
        response.setEstimatedDuration(service.getEstimatedDuration());
        response.setIsActive(service.getIsActive());
        response.setCreatedAt(service.getCreatedAt());
        return response;
    }
}