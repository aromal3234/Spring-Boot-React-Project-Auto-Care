import api from "./api";

export const getServices = () => api.get("/services");
export const getServiceById = (id) => api.get(`/services/${id}`);
export const createService = (payload) => api.post("/services", payload);
export const updateService = (id, payload) => api.put(`/services/${id}`, payload);
export const deactivateService = (id) => api.patch(`/services/${id}/deactivate`);
