import { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try { return JSON.parse(localStorage.getItem("mp_user")); } catch { return null; }
    });
    const [loading, setLoading] = useState(false);

    const login = async (email, password) => {
        const res = await authAPI.login({ email, password });
        const { token, user: u } = res.data;
        localStorage.setItem("mp_token", token);
        localStorage.setItem("mp_user", JSON.stringify(u));
        setUser(u);
        return u;
    };

    const register = async (name, email, password, admin_code = "") => {
        const res = await authAPI.register({ name, email, password, admin_code });
        const { token, user: u } = res.data;
        localStorage.setItem("mp_token", token);
        localStorage.setItem("mp_user", JSON.stringify(u));
        setUser(u);
        return u;
    };

    const logout = () => {
        localStorage.removeItem("mp_token");
        localStorage.removeItem("mp_user");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
