import api from "./api";

export const getMechanics = () => api.get("/mechanics");
export const getMechanicById = (id) => api.get(`/mechanics/${id}`);
export const createMechanic = (payload) => api.post("/mechanics", payload);
export const updateMechanic = (id, payload) => api.put(`/mechanics/${id}`, payload);
export const deactivateMechanic = (id) => api.patch(`/mechanics/${id}/deactivate`);
export const getMyAppointments = () => api.get("/mechanic/appointments");
export const updateMyAppointmentStatus = (id, status) => (
    api.patch(`/mechanic/appointments/${id}/status`, { status })
);
