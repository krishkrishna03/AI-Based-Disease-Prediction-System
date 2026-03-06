import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api" });

// Attach JWT token to every request
API.interceptors.request.use((config) => {
    const token = localStorage.getItem("mp_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Auto-logout on 401
API.interceptors.response.use(
    (res) => res,
    (err) => {
        if (err.response?.status === 401) {
            localStorage.removeItem("mp_token");
            localStorage.removeItem("mp_user");
            window.location.href = "/login";
        }
        return Promise.reject(err);
    }
);

export const authAPI = {
    register: (d) => API.post("/auth/register", d),
    login: (d) => API.post("/auth/login", d),
    me: () => API.get("/auth/me"),
};

export const predictAPI = {
    diabetes: (d) => API.post("/predict/diabetes", d),
    heart: (d) => API.post("/predict/heart", d),
    cancer: (d) => API.post("/predict/cancer", d),
};

export const historyAPI = {
    list: (limit = 50) => API.get(`/predictions/history?limit=${limit}`),
    stats: () => API.get("/predictions/stats"),
};

export const symptomsAPI = {
    check: (symptoms) => API.post("/symptoms/check", { symptoms }),
};

export const hospitalsAPI = {
    nearby: (lat, lon, radius = 5000) =>
        API.get(`/hospitals/nearby?lat=${lat}&lon=${lon}&radius=${radius}`),
};

export const adminAPI = {
    users: () => API.get("/admin/users"),
    predictions: () => API.get("/admin/predictions"),
    stats: () => API.get("/admin/stats"),
};

export default API;
