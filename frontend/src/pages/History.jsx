import { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import { historyAPI } from "../services/api";
import { Loader2, RefreshCw } from "lucide-react";

const DISEASE_COLORS = {
    Diabetes: "badge-blue",
    "Heart Disease": "badge-red",
    "Breast Cancer": "badge-purple",
};

function RiskBadge({ risk }) {
    const cls = { High: "badge-red", Medium: "badge-amber", Low: "badge-green" }[risk] || "badge-blue";
    return <span className={cls}>{risk}</span>;
}

export default function History() {
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("All");

    const load = () => {
        setLoading(true);
        historyAPI.list(100)
            .then((r) => setPredictions(r.data.predictions || []))
            .catch(() => { })
            .finally(() => setLoading(false));
    };

    useEffect(load, []);

    const diseases = ["All", ...new Set(predictions.map((p) => p.disease))];
    const filtered = filter === "All" ? predictions : predictions.filter((p) => p.disease === filter);

    return (
        <AppLayout>
            <div className="animate-fade-up">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="font-display font-bold text-3xl text-white">Prediction History</h1>
                        <p className="text-gray-500 mt-1">{predictions.length} total predictions</p>
                    </div>
                    <button onClick={load} className="btn-ghost border border-gray-700">
                        <RefreshCw size={15} /> Refresh
                    </button>
                </div>

                {/* Filters */}
                <div className="flex gap-2 flex-wrap mb-5">
                    {diseases.map((d) => (
                        <button
                            key={d}
                            onClick={() => setFilter(d)}
                            className={`px-4 py-1.5 rounded-lg text-sm font-medium border transition-all ${filter === d
                                    ? "bg-blue-600/20 border-blue-500/50 text-blue-300"
                                    : "bg-gray-900 border-gray-700 text-gray-400 hover:text-gray-300"
                                }`}
                        >
                            {d}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="flex items-center justify-center h-40">
                        <Loader2 size={28} className="animate-spin text-blue-500" />
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="card text-center py-16 text-gray-600">
                        No predictions found. Run your first prediction!
                    </div>
                ) : (
                    <div className="card overflow-hidden p-0">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-800/50 border-b border-gray-800">
                                    <tr className="text-gray-500 text-left">
                                        <th className="px-5 py-3 font-medium">#</th>
                                        <th className="px-5 py-3 font-medium">Disease</th>
                                        <th className="px-5 py-3 font-medium">Result</th>
                                        <th className="px-5 py-3 font-medium">Confidence</th>
                                        <th className="px-5 py-3 font-medium">Risk</th>
                                        <th className="px-5 py-3 font-medium">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800/40">
                                    {filtered.map((p, i) => (
                                        <tr key={p.id} className="hover:bg-gray-800/20 transition-colors">
                                            <td className="px-5 py-3.5 text-gray-600">{filtered.length - i}</td>
                                            <td className="px-5 py-3.5">
                                                <span className={DISEASE_COLORS[p.disease] || "badge-blue"}>{p.disease}</span>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <span className={p.result === "Negative" || p.result === "Benign" ? "text-emerald-400 font-medium" : "text-red-400 font-medium"}>
                                                    {p.result}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-20 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full rounded-full ${p.risk_level === "High" ? "bg-red-500" : p.risk_level === "Medium" ? "bg-amber-500" : "bg-emerald-500"}`}
                                                            style={{ width: `${p.probability}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-gray-400">{p.probability}%</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5"><RiskBadge risk={p.risk_level} /></td>
                                            <td className="px-5 py-3.5 text-gray-500">
                                                {p.created_at ? new Date(p.created_at).toLocaleString() : "—"}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
