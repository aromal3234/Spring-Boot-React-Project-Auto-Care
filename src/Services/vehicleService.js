import api from "./api";

export const getVehicles = () => api.get("/vehicles");
export const getVehicleById = (id) => api.get(`/vehicles/${id}`);
export const createVehicle = (payload) => api.post("/vehicles", payload);
export const updateVehicle = (id, payload) => api.put(`/vehicles/${id}`, payload);
export const deactivateVehicle = (id) => api.patch(`/vehicles/${id}/deactivate`);
