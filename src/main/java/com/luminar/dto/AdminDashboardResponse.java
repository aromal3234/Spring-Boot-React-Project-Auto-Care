package com.luminar.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class AdminDashboardResponse {

    private BigDecimal totalIncome = BigDecimal.ZERO;
    private BigDecimal receivedIncome = BigDecimal.ZERO;
    private BigDecimal outstandingIncome = BigDecimal.ZERO;
    private long totalAppointments;
    private long completedAppointments;
    private List<ServiceIncome> serviceIncomes = new ArrayList<>();

    public BigDecimal getTotalIncome() { return totalIncome; }
    public void setTotalIncome(BigDecimal totalIncome) { this.totalIncome = totalIncome; }

    public BigDecimal getReceivedIncome() { return receivedIncome; }
    public void setReceivedIncome(BigDecimal receivedIncome) { this.receivedIncome = receivedIncome; }

    public BigDecimal getOutstandingIncome() { return outstandingIncome; }
    public void setOutstandingIncome(BigDecimal outstandingIncome) { this.outstandingIncome = outstandingIncome; }

    public long getTotalAppointments() { return totalAppointments; }
    public void setTotalAppointments(long totalAppointments) { this.totalAppointments = totalAppointments; }

    public long getCompletedAppointments() { return completedAppointments; }
    public void setCompletedAppointments(long completedAppointments) { this.completedAppointments = completedAppointments; }

    public List<ServiceIncome> getServiceIncomes() { return serviceIncomes; }
    public void setServiceIncomes(List<ServiceIncome> serviceIncomes) { this.serviceIncomes = serviceIncomes; }

    public static class ServiceIncome {
        private Long serviceId;
        private String serviceName;
        private long quantity;
        private BigDecimal totalIncome = BigDecimal.ZERO;

        public Long getServiceId() { return serviceId; }
        public void setServiceId(Long serviceId) { this.serviceId = serviceId; }
        public String getServiceName() { return serviceName; }
        public void setServiceName(String serviceName) { this.serviceName = serviceName; }
        public long getQuantity() { return quantity; }
        public void setQuantity(long quantity) { this.quantity = quantity; }
        public BigDecimal getTotalIncome() { return totalIncome; }
        public void setTotalIncome(BigDecimal totalIncome) { this.totalIncome = totalIncome; }
    }
}
