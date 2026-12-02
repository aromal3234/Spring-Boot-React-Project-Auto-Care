package com.luminar.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.luminar.controller.InvoiceController.InvoiceResponse;
import com.luminar.controller.InvoiceController.PaymentRequest;
import com.luminar.entity.Appointment;
import com.luminar.entity.AppointmentService;
import com.luminar.entity.Invoice;
import com.luminar.enums.AppointmentStatus;
import com.luminar.enums.PaymentMethod;
import com.luminar.enums.PaymentStatus;
import com.luminar.repository.AppointmentRepository;
import com.luminar.repository.AppointmentServiceRepository;
import com.luminar.repository.InvoiceRepository;

@Service
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentServiceRepository appointmentServiceRepository;

    public InvoiceService(
            InvoiceRepository invoiceRepository,
            AppointmentRepository appointmentRepository,
            AppointmentServiceRepository appointmentServiceRepository) {
        this.invoiceRepository = invoiceRepository;
        this.appointmentRepository = appointmentRepository;
        this.appointmentServiceRepository = appointmentServiceRepository;
    }

    @Transactional
    public InvoiceResponse generateInvoice(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found"));

        if (appointment.getStatus() != AppointmentStatus.COMPLETED) {
            throw new IllegalArgumentException("Invoice can only be generated for completed appointments");
        }

        if (invoiceRepository.existsByAppointmentAppointmentId(appointmentId)) {
            return toResponse(invoiceRepository.findByAppointmentAppointmentId(appointmentId).orElseThrow());
        }

        List<AppointmentService> appointmentServices =
                appointmentServiceRepository.findByAppointmentAppointmentId(appointmentId);

        BigDecimal subtotal = appointmentServices.stream()
                .map(item -> item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal taxAmount = subtotal.multiply(BigDecimal.valueOf(0.10));
        BigDecimal totalAmount = subtotal.add(taxAmount);

        Invoice invoice = new Invoice();
        invoice.setAppointment(appointment);
        invoice.setInvoiceNumber("INV-" + System.currentTimeMillis());
        invoice.setInvoiceDate(LocalDate.now());
        invoice.setSubtotal(subtotal);
        invoice.setTaxAmount(taxAmount);
        invoice.setDiscount(BigDecimal.ZERO);
        invoice.setTotalAmount(totalAmount);
        invoice.setPaymentStatus(PaymentStatus.UNPAID);
        invoice.setAmountPaid(BigDecimal.ZERO);
        invoice.setCreatedAt(LocalDateTime.now());

        return toResponse(invoiceRepository.save(invoice));
    }

    public List<InvoiceResponse> getAllInvoices() {
        return invoiceRepository.findAll().stream()
                .map(this::toResponse)
                .collect(java.util.stream.Collectors.toList());
    }

    public InvoiceResponse getInvoiceById(Long id) {
        return toResponse(invoiceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found")));
    }

    @Transactional
    public InvoiceResponse updatePayment(Long invoiceId, PaymentRequest request) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found"));

        if (request.getPaymentMethod() == null) {
            throw new IllegalArgumentException("Payment method is required");
        }

        if (request.getAmountPaid() == null || request.getAmountPaid().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Payment amount must be greater than zero");
        }

        BigDecimal newAmountPaid = invoice.getAmountPaid().add(request.getAmountPaid());
        invoice.setAmountPaid(newAmountPaid);
        invoice.setPaymentMethod(request.getPaymentMethod());

        if (newAmountPaid.compareTo(invoice.getTotalAmount()) >= 0) {
            invoice.setPaymentStatus(PaymentStatus.PAID);
            invoice.setPaidAt(LocalDateTime.now());
        } else {
            invoice.setPaymentStatus(PaymentStatus.PARTIALLY_PAID);
        }

        return toResponse(invoiceRepository.save(invoice));
    }

    private InvoiceResponse toResponse(Invoice invoice) {
        InvoiceResponse response = new InvoiceResponse();
        response.setInvoiceId(invoice.getInvoiceId());
        response.setAppointmentId(invoice.getAppointment() != null ? invoice.getAppointment().getAppointmentId() : null);
        response.setInvoiceNumber(invoice.getInvoiceNumber());
        response.setInvoiceDate(invoice.getInvoiceDate());
        response.setSubtotal(invoice.getSubtotal());
        response.setTaxAmount(invoice.getTaxAmount());
        response.setDiscount(invoice.getDiscount());
        response.setTotalAmount(invoice.getTotalAmount());
        response.setPaymentStatus(invoice.getPaymentStatus());
        response.setPaymentMethod(invoice.getPaymentMethod());
        response.setAmountPaid(invoice.getAmountPaid());
        response.setPaidAt(invoice.getPaidAt());
        response.setCreatedAt(invoice.getCreatedAt());
        return response;
    }
}