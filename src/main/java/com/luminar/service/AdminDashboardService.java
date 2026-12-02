package com.luminar.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.luminar.dto.AdminDashboardResponse;
import com.luminar.entity.Appointment;
import com.luminar.entity.AppointmentService;
import com.luminar.entity.Invoice;
import com.luminar.enums.AppointmentStatus;
import com.luminar.repository.AppointmentRepository;
import com.luminar.repository.AppointmentServiceRepository;
import com.luminar.repository.InvoiceRepository;

@Service
public class AdminDashboardService {

    private final AppointmentRepository appointmentRepository;
    private final AppointmentServiceRepository appointmentServiceRepository;
    private final InvoiceRepository invoiceRepository;

    public AdminDashboardService(AppointmentRepository appointmentRepository,
            AppointmentServiceRepository appointmentServiceRepository,
            InvoiceRepository invoiceRepository) {
        this.appointmentRepository = appointmentRepository;
        this.appointmentServiceRepository = appointmentServiceRepository;
        this.invoiceRepository = invoiceRepository;
    }

    public AdminDashboardResponse getDashboard() {
        AdminDashboardResponse response = new AdminDashboardResponse();
        List<Appointment> appointments = appointmentRepository.findAll();

        response.setTotalAppointments(appointments.size());
        response.setCompletedAppointments(appointments.stream()
                .filter(appointment -> appointment.getStatus() == AppointmentStatus.COMPLETED)
                .count());

        BigDecimal totalIncome = BigDecimal.ZERO;
        Map<Long, AdminDashboardResponse.ServiceIncome> incomeByService = new LinkedHashMap<>();

        for (Appointment appointment : appointments) {
            List<AppointmentService> selectedServices =
                    appointmentServiceRepository.findByAppointmentAppointmentId(appointment.getAppointmentId());

            for (AppointmentService selectedService : selectedServices) {
                BigDecimal serviceIncome = selectedService.getUnitPrice()
                        .multiply(BigDecimal.valueOf(selectedService.getQuantity()));
                totalIncome = totalIncome.add(serviceIncome);

                Long serviceId = selectedService.getService().getServiceId();
                AdminDashboardResponse.ServiceIncome breakdown = incomeByService.computeIfAbsent(serviceId, id -> {
                    AdminDashboardResponse.ServiceIncome item = new AdminDashboardResponse.ServiceIncome();
                    item.setServiceId(serviceId);
                    item.setServiceName(selectedService.getService().getServiceName());
                    item.setQuantity(0);
                    item.setTotalIncome(BigDecimal.ZERO);
                    return item;
                });

                breakdown.setQuantity(breakdown.getQuantity() + selectedService.getQuantity());
                breakdown.setTotalIncome(breakdown.getTotalIncome().add(serviceIncome));
            }
        }

        BigDecimal receivedIncome = invoiceRepository.findAll().stream()
                .map(Invoice::getAmountPaid)
                .filter(amount -> amount != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        response.setTotalIncome(totalIncome);
        response.setReceivedIncome(receivedIncome);
        response.setOutstandingIncome(totalIncome.subtract(receivedIncome).max(BigDecimal.ZERO));
        response.setServiceIncomes(new ArrayList<>(incomeByService.values()));
        return response;
    }
}
