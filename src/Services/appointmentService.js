import api from "./api";

export const getAppointments = () => api.get("/appointments");
export const getAppointmentById = (id) => api.get(`/appointments/${id}`);
export const createAppointment = (payload) => api.post("/appointments", payload);
export const deleteAppointment = (id) => api.delete(`/appointments/${id}`);
export const assignMechanic = (id, mechanicId) => (
    api.patch(`/appointments/${id}/assign-mechanic`, { mechanicId })
);
export const updateAppointmentStatus = (id, status) => (
    api.patch(`/appointments/${id}/status`, { status })
);
export const updateRepairNotes = (id, repairNotes) => (
    api.patch(`/appointments/${id}/notes`, { repairNotes })
);
export const getMyMechanicAppointments = () => api.get("/mechanic/appointments");
