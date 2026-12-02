import api from "./api";

export const createInvoiceForAppointment = (appointmentId) => (
    api.post(`/appointments/${appointmentId}/invoice`)
);
export const getInvoices = () => api.get("/invoices");
export const getInvoiceById = (id) => api.get(`/invoices/${id}`);
export const payInvoice = (id, payload) => api.post(`/invoices/${id}/payment`, payload);
