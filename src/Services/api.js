import axios from "axios";
import {
    clearAuthSession,
    getAccessToken,
    readAuthSession,
} from "./authStorage";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

const statusMessages = {
    400: "The request was invalid. Check the submitted information.",
    401: "Your session is invalid or has expired. Please sign in again.",
    403: "You do not have permission to perform this action.",
    404: "The requested record or resource was not found.",
    500: "The server encountered an error. Please try again later.",
};

api.interceptors.request.use((config) => {
    const storedSession = readAuthSession();
    const isPasswordChangeRequest = config.method?.toLowerCase() === "put"
        && config.url?.replace(/\/+$/, "").endsWith("/auth/change-password");
    if (
        storedSession?.user?.role === "MECHANIC"
        && storedSession.user.mustChangePassword
        && !isPasswordChangeRequest
    ) {
        return Promise.reject(new Error("Change your password before accessing AutoCare resources."));
    }

    const accessToken = getAccessToken();
    if (accessToken && !config.skipAuth) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        if (status === 401 && getAccessToken()) {
            clearAuthSession();
            window.dispatchEvent(new Event("autocare:unauthorized"));
        }
        if (status) {
            error.message = error.response?.data?.message || statusMessages[status] || `Request failed with status ${status}.`;
        } else if (error.request) {
            error.message = "Unable to reach the AutoCare server. Check that the backend is running.";
        }
        return Promise.reject(error);
    },
);

export default api;
