import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { historyAPI } from "../services/api";
import AppLayout from "../components/AppLayout";
import {
    LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend,
} from "recharts";
import { Activity, TrendingUp, AlertTriangle, CheckCircle, ChevronRight } from "lucide-react";

const RISK_COLORS = { High: "#ef4444", Medium: "#f59e0b", Low: "#22c55e" };
const DISEASE_COLORS = { Diabetes: "#3b82f6", "Heart Disease": "#ef4444", "Breast Cancer": "#a855f7" };

function StatCard({ icon: Icon, label, value, color, sub }) {
    return (
        <div className="card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
                <Icon size={22} className="text-white" />
            </div>
            <div>
                <div className="text-2xl font-display font-bold text-white">{value}</div>
                <div className="text-gray-500 text-sm">{label}</div>
                {sub && <div className="text-xs text-gray-600 mt-0.5">{sub}</div>}
            </div>
        </div>
    );
}

function RiskBadge({ risk }) {
    const cls = {
        High: "badge-red",
        Medium: "badge-amber",
        Low: "badge-green",
    }[risk] || "badge-blue";
    return <span className={cls}>{risk}</span>;
}

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([historyAPI.stats(), historyAPI.list(20)])
            .then(([s, h]) => {
                setStats(s.data);
                setHistory(h.data.predictions || []);
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    // Build chart data: last 7 days
    const chartData = (() => {
        const days = {};
        const now = Date.now();
        for (let i = 6; i >= 0; i--) {
            const d = new Date(now - i * 86400000);
            days[d.toISOString().slice(0, 10)] = 0;
        }
        history.forEach((p) => {
            const d = (p.created_at || "").slice(0, 10);
            if (d in days) days[d]++;
        });
        return Object.entries(days).map(([date, count]) => ({
            date: date.slice(5),  // MM-DD
            count,
        }));
    })();

    const pieData = stats
        ? Object.entries(stats.disease_counts || {}).map(([name, value]) => ({ name, value }))
        : [];

    if (loading) {
        return (
            <AppLayout>
                <div className="flex items-center justify-center h-64">
                    <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="animate-fade-up">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="font-display font-bold text-3xl text-white">
                        Welcome back, {user?.name?.split(" ")[0]} 👋
                    </h1>
                    <p className="text-gray-500 mt-1">Here's your health prediction overview.</p>
                </div>

                {/* Stats */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <StatCard icon={Activity} label="Total Predictions" value={stats?.total ?? 0} color="bg-blue-600" />
                    <StatCard icon={AlertTriangle} label="High Risk" value={stats?.high_risk ?? 0} color="bg-red-600" sub="Needs attention" />
                    <StatCard icon={CheckCircle} label="Diseases Checked" value={Object.keys(stats?.disease_counts || {}).length} color="bg-emerald-600" />
                    <StatCard icon={TrendingUp} label="This Week" value={history.filter(p => new Date(p.created_at) > new Date(Date.now() - 7 * 86400000)).length} color="bg-purple-600" />
                </div>

                <div className="grid lg:grid-cols-3 gap-6 mb-6">
                    {/* Line chart */}
                    <div className="card lg:col-span-2">
                        <h2 className="font-semibold text-white mb-4">Predictions — Last 7 Days</h2>
                        <ResponsiveContainer width="100%" height={180}>
                            <LineChart data={chartData}>
                                <XAxis dataKey="date" stroke="#4b5563" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                                <YAxis stroke="#4b5563" tick={{ fontSize: 11, fill: "#9ca3af" }} allowDecimals={false} />
                                <Tooltip contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 10, color: "#f9fafb" }} />
                                <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={{ fill: "#3b82f6", r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Pie chart */}
                    <div className="card">
                        <h2 className="font-semibold text-white mb-4">By Disease</h2>
                        {pieData.length > 0 ? (
                            <ResponsiveContainer width="100%" height={180}>
                                <PieChart>
                                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} label={false}>
                                        {pieData.map((entry) => (
                                            <Cell key={entry.name} fill={DISEASE_COLORS[entry.name] || "#6b7280"} />
                                        ))}
                                    </Pie>
                                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "#9ca3af" }} />
                                    <Tooltip contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 10 }} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-40 text-gray-600 text-sm">
                                No predictions yet.<br />
                                <Link to="/predict" className="text-blue-400 mt-1 hover:underline">Run your first prediction →</Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recent predictions */}
                <div className="card">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-white">Recent Predictions</h2>
                        <Link to="/history" className="text-blue-400 text-sm hover:text-blue-300 flex items-center gap-1">
                            View all <ChevronRight size={14} />
                        </Link>
                    </div>
                    {history.length === 0 ? (
                        <div className="text-gray-600 text-sm py-8 text-center">
                            No predictions yet. <Link to="/predict" className="text-blue-400 hover:underline">Start predicting</Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-gray-500 text-left border-b border-gray-800">
                                        <th className="pb-3 font-medium">Disease</th>
                                        <th className="pb-3 font-medium">Result</th>
                                        <th className="pb-3 font-medium">Confidence</th>
                                        <th className="pb-3 font-medium">Risk</th>
                                        <th className="pb-3 font-medium">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800/50">
                                    {history.slice(0, 8).map((p) => (
                                        <tr key={p.id} className="hover:bg-gray-800/30 transition-colors">
                                            <td className="py-3 font-medium text-white">{p.disease}</td>
                                            <td className="py-3">
                                                <span className={p.result === "Negative" || p.result === "Benign" ? "text-emerald-400" : "text-red-400"}>
                                                    {p.result}
                                                </span>
                                            </td>
                                            <td className="py-3 text-gray-400">{p.probability}%</td>
                                            <td className="py-3"><RiskBadge risk={p.risk_level} /></td>
                                            <td className="py-3 text-gray-500">{p.created_at?.slice(0, 10) || "—"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Quick actions */}
                <div className="grid sm:grid-cols-3 gap-4 mt-6">
                    {[
                        { to: "/predict", emoji: "🔬", label: "New Prediction", desc: "Check disease risk now" },
                        { to: "/symptom-checker", emoji: "🩺", label: "Symptom Checker", desc: "Analyse your symptoms" },
                        { to: "/hospitals", emoji: "🏥", label: "Find Hospitals", desc: "Locate care near you" },
                    ].map((a) => (
                        <Link key={a.to} to={a.to} className="card hover:border-blue-500/30 transition-colors group flex items-center gap-4">
                            <span className="text-3xl">{a.emoji}</span>
                            <div>
                                <div className="font-semibold text-white group-hover:text-blue-400 transition-colors">{a.label}</div>
                                <div className="text-gray-500 text-xs">{a.desc}</div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
