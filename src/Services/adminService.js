import api from "./api";

export const getDashboardData = () => Promise.all([
    api.get("/customers"),
    api.get("/mechanics"),
    api.get("/vehicles"),
    api.get("/appointments"),
]);

export const getAdminDashboard = () => api.get("/admin/dashboard");

export const getCustomers = () => api.get("/customers");
export const getMechanics = () => api.get("/mechanics");
export const getVehicles = () => api.get("/vehicles");
export const getServices = () => api.get("/services");
export const getAppointments = () => api.get("/appointments");
export const getInvoices = () => api.get("/invoices");
