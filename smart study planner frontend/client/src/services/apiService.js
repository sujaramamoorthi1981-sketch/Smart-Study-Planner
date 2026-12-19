
import axios from "axios";

const API_URL = "http://localhost:5000";

const api = axios.create({
    baseURL: API_URL
});

// Automatically send login token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Register
export const registerUser = async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
};

// Login
export const loginUser = async (userData) => {
    const response = await api.post("/auth/login", userData);
    return response.data;
};

// Get sessions
export const getSessions = async () => {
    const response = await api.get("/sessions");
    return response.data;
};

// Get session by ID
export const getSessionById = async (id) => {
    const response = await api.get(`/sessions/${id}`);
    return response.data;
};

// Add session
export const addSession = async (sessionData) => {
    const response = await api.post("/sessions", sessionData);
    return response.data;
};

// Update session
export const updateSession = async (id, sessionData) => {
    const response = await api.put(`/sessions/${id}`, sessionData);
    return response.data;
};

// Delete session
export const deleteSession = async (id) => {
    const response = await api.delete(`/sessions/${id}`);
    return response.data;
};

export default api;