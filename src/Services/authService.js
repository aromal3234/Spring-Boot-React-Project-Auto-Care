import api from "./api";

export function login(payload) {
    return api.post("/auth/login", payload, { skipAuth: true });
}

export function register(payload) {
    return api.post("/auth/register", payload, { skipAuth: true });
}

export function changePassword(payload) {
    return api.put("/auth/change-password", payload);
}
