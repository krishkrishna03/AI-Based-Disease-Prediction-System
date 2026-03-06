import { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import { adminAPI } from "../services/api";
import { Users, Activity, AlertTriangle, PieChart, Loader2, RefreshCw } from "lucide-react";

function StatCard({ icon: Icon, label, value, color }) {
    return (
        <div className="card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
                <Icon size={22} className="text-white" />
            </div>
            <div>
                <div className="text-2xl font-display font-bold text-white">{value}</div>
                <div className="text-gray-500 text-sm">{label}</div>
            </div>
        </div>
    );
}

export default function Admin() {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [preds, setPreds] = useState([]);
    const [tab, setTab] = useState("overview");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const load = () => {
        setLoading(true); setError(null);
        Promise.all([adminAPI.stats(), adminAPI.users(), adminAPI.predictions()])
            .then(([s, u, p]) => {
                setStats(s.data);
                setUsers(u.data.users || []);
                setPreds(p.data.predictions || []);
            })
            .catch((e) => setError(e.response?.data?.error || "Failed to load admin data."))
            .finally(() => setLoading(false));
    };

    useEffect(load, []);

    return (
        <AppLayout>
            <div className="animate-fade-up">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="font-display font-bold text-3xl text-white">Admin Panel</h1>
                        <p className="text-gray-500 mt-1">System-wide statistics and management</p>
                    </div>
                    <button onClick={load} className="btn-ghost border border-gray-700">
                        <RefreshCw size={15} /> Refresh
                    </button>
                </div>

                {error && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm mb-5">⚠️ {error}</div>
                )}

                {loading ? (
                    <div className="flex items-center justify-center h-40">
                        <Loader2 size={28} className="animate-spin text-blue-500" />
                    </div>
                ) : (
                    <>
                        {/* Stats */}
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                            <StatCard icon={Users} label="Total Users" value={stats?.total_users ?? 0} color="bg-blue-600" />
                            <StatCard icon={Activity} label="Total Predictions" value={stats?.total_predictions ?? 0} color="bg-purple-600" />
                            <StatCard icon={AlertTriangle} label="High Risk Cases" value={stats?.high_risk ?? 0} color="bg-red-600" />
                            <StatCard icon={PieChart} label="Diseases Covered" value={Object.keys(stats?.by_disease || {}).length} color="bg-amber-600" />
                        </div>

                        {/* By disease */}
                        {Object.keys(stats?.by_disease || {}).length > 0 && (
                            <div className="card mb-6">
                                <h2 className="font-semibold text-white mb-3">Predictions by Disease</h2>
                                <div className="grid sm:grid-cols-3 gap-3">
                                    {Object.entries(stats.by_disease).map(([d, c]) => (
                                        <div key={d} className="card-sm flex items-center justify-between">
                                            <span className="text-gray-300 text-sm">{d}</span>
                                            <span className="font-bold text-white">{c}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Tabs */}
                        <div className="flex gap-2 mb-4">
                            {["users", "predictions"].map((t) => (
                                <button
                                    key={t}
                                    onClick={() => setTab(t)}
                                    className={`px-5 py-2 rounded-lg text-sm font-medium border transition-all ${tab === t ? "bg-blue-600/20 border-blue-500/40 text-blue-300" : "bg-gray-900 border-gray-700 text-gray-400 hover:text-gray-300"
                                        }`}
                                >
                                    {t === "users" ? `👤 Users (${users.length})` : `📊 Predictions (${preds.length})`}
                                </button>
                            ))}
                        </div>

                        {/* Users table */}
                        {tab === "users" && (
                            <div className="card overflow-hidden p-0">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-800/50 border-b border-gray-800">
                                            <tr className="text-gray-500 text-left">
                                                <th className="px-5 py-3 font-medium">Name</th>
                                                <th className="px-5 py-3 font-medium">Email</th>
                                                <th className="px-5 py-3 font-medium">Role</th>
                                                <th className="px-5 py-3 font-medium">Joined</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-800/40">
                                            {users.map((u) => (
                                                <tr key={u.id} className="hover:bg-gray-800/20">
                                                    <td className="px-5 py-3 font-medium text-white">{u.name}</td>
                                                    <td className="px-5 py-3 text-gray-400">{u.email}</td>
                                                    <td className="px-5 py-3">
                                                        <span className={u.role === "admin" ? "badge-red" : "badge-blue"}>{u.role}</span>
                                                    </td>
                                                    <td className="px-5 py-3 text-gray-500">{u.created_at?.slice(0, 10) || "—"}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Predictions table */}
                        {tab === "predictions" && (
                            <div className="card overflow-hidden p-0">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-800/50 border-b border-gray-800">
                                            <tr className="text-gray-500 text-left">
                                                <th className="px-5 py-3 font-medium">Disease</th>
                                                <th className="px-5 py-3 font-medium">Result</th>
                                                <th className="px-5 py-3 font-medium">Confidence</th>
                                                <th className="px-5 py-3 font-medium">Risk</th>
                                                <th className="px-5 py-3 font-medium">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-800/40">
                                            {preds.map((p) => (
                                                <tr key={p.id} className="hover:bg-gray-800/20">
                                                    <td className="px-5 py-3 font-medium text-white">{p.disease}</td>
                                                    <td className="px-5 py-3">
                                                        <span className={p.result === "Negative" || p.result === "Benign" ? "text-emerald-400" : "text-red-400"}>{p.result}</span>
                                                    </td>
                                                    <td className="px-5 py-3 text-gray-400">{p.probability}%</td>
                                                    <td className="px-5 py-3">
                                                        <span className={{ High: "badge-red", Medium: "badge-amber", Low: "badge-green" }[p.risk_level] || "badge-blue"}>
                                                            {p.risk_level}
                                                        </span>
                                                    </td>
                                                    <td className="px-5 py-3 text-gray-500">{p.created_at?.slice(0, 10) || "—"}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </AppLayout>
    );
}
