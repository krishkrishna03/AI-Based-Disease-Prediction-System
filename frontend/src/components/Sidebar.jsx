import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
    LayoutDashboard, Activity, History, Stethoscope,
    MapPin, ShieldCheck, LogOut, Dna, Menu, X,
} from "lucide-react";
import { useState } from "react";

const NAV = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/predict", icon: Activity, label: "Predict Disease" },
    { to: "/history", icon: History, label: "History" },
    { to: "/symptom-checker", icon: Stethoscope, label: "Symptom Checker" },
    { to: "/hospitals", icon: MapPin, label: "Find Hospitals" },
];

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);

    const handleLogout = () => { logout(); navigate("/"); };

    const links = (
        <nav className="flex flex-col gap-1 flex-1 mt-4">
            {NAV.map(({ to, icon: Icon, label }) => (
                <NavLink
                    key={to} to={to}
                    className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
                    onClick={() => setOpen(false)}
                >
                    <Icon size={18} /> {label}
                </NavLink>
            ))}
            {user?.role === "admin" && (
                <NavLink
                    to="/admin"
                    className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
                    onClick={() => setOpen(false)}
                >
                    <ShieldCheck size={18} /> Admin Panel
                </NavLink>
            )}
        </nav>
    );

    return (
        <>
            {/* Mobile toggle */}
            <button
                onClick={() => setOpen(!open)}
                className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 hover:text-white"
            >
                {open ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Backdrop */}
            {open && (
                <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed top-0 left-0 h-full w-64 bg-gray-950 border-r border-gray-800 z-40
        flex flex-col p-4
        transition-transform duration-300
        ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
                {/* Brand */}
                <div className="flex items-center gap-3 mb-6 px-1">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                        <Dna size={18} className="text-white" />
                    </div>
                    <span className="font-display font-bold text-lg text-white">MediPredict</span>
                </div>

                {links}

                {/* User section */}
                <div className="pt-4 border-t border-gray-800 mt-2">
                    <div className="flex items-center gap-3 px-2 mb-3">
                        <div className="w-8 h-8 rounded-full bg-blue-600/30 flex items-center justify-center text-blue-400 text-sm font-bold">
                            {user?.name?.[0]?.toUpperCase() || "U"}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.role}</p>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
                        <LogOut size={16} /> Sign Out
                    </button>
                </div>
            </aside>
        </>
    );
}
