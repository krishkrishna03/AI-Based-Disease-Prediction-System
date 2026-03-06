import { useState } from "react";
import AppLayout from "../components/AppLayout";
import { symptomsAPI } from "../services/api";
import { Loader2, Search, Stethoscope } from "lucide-react";

const EXAMPLE_SYMPTOMS = [
    "fever, headache, fatigue",
    "chest pain, shortness of breath",
    "frequent urination, excessive thirst, blurred vision",
    "breast lump, skin changes",
];

function ResultCard({ r }) {
    const prob = r.probability;
    const barColor = r.risk === "High" ? "bg-red-500" : r.risk === "Medium" ? "bg-amber-500" : "bg-emerald-500";
    const badgeCls = r.risk === "High" ? "badge-red" : r.risk === "Medium" ? "badge-amber" : "badge-green";
    return (
        <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-800/50 border border-gray-700/50 hover:border-gray-600 transition-colors animate-slide-in">
            <div className="flex-1">
                <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-white text-sm">{r.disease}</span>
                    <span className={badgeCls}>{r.risk}</span>
                </div>
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${barColor} transition-all duration-700`} style={{ width: `${prob}%` }} />
                </div>
                <div className="text-xs text-gray-500 mt-1">{prob}% probability match</div>
            </div>
        </div>
    );
}

export default function SymptomChecker() {
    const [input, setInput] = useState("");
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const check = async (symptoms) => {
        const s = symptoms || input;
        if (!s.trim()) return;
        setLoading(true); setResults(null); setError(null);
        setInput(s);
        try {
            const res = await symptomsAPI.check(s);
            setResults(res.data);
        } catch (err) {
            setError(err.response?.data?.error || "Failed to analyse symptoms.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <AppLayout>
            <div className="max-w-2xl animate-fade-up">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center">
                        <Stethoscope size={20} className="text-purple-400" />
                    </div>
                    <div>
                        <h1 className="font-display font-bold text-3xl text-white">Symptom Checker</h1>
                        <p className="text-gray-500 text-sm">Describe your symptoms and get possible diagnoses</p>
                    </div>
                </div>

                <div className="card mt-6">
                    <label className="label">Enter your symptoms</label>
                    <p className="text-gray-600 text-xs mb-2">Separate multiple symptoms with commas. Be as specific as possible.</p>
                    <textarea
                        className="input h-28 resize-none"
                        placeholder="e.g. fever, headache, fatigue, chest pain..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                    />
                    <button
                        onClick={() => check()}
                        disabled={loading || !input.trim()}
                        className="btn-primary mt-3 px-7 py-2.5"
                    >
                        {loading ? <><Loader2 size={15} className="animate-spin" /> Analysing…</> : <><Search size={15} /> Analyse Symptoms</>}
                    </button>

                    {/* Examples */}
                    <div className="mt-4">
                        <p className="text-gray-600 text-xs mb-2">Try an example:</p>
                        <div className="flex flex-wrap gap-2">
                            {EXAMPLE_SYMPTOMS.map((ex) => (
                                <button
                                    key={ex}
                                    onClick={() => check(ex)}
                                    className="text-xs px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700 text-gray-400 hover:text-white hover:border-gray-600 transition-all"
                                >
                                    {ex}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm">⚠️ {error}</div>
                )}

                {results && (
                    <div className="card mt-5 animate-fade-up">
                        <h2 className="font-semibold text-white mb-1">Analysis Results</h2>
                        <p className="text-gray-500 text-xs mb-4">
                            Symptoms analysed: <span className="text-gray-300 italic">"{results.symptoms}"</span>
                        </p>

                        {results.results?.length === 0 || (results.results?.length === 1 && results.results[0].probability === 0) ? (
                            <p className="text-gray-500 text-sm">No matching diseases found for the given symptoms. Try adding more specific symptoms.</p>
                        ) : (
                            <div className="grid gap-3">
                                {results.results.map((r, i) => (
                                    <ResultCard key={i} r={r} />
                                ))}
                            </div>
                        )}

                        <div className="mt-5 p-3 rounded-xl bg-amber-500/8 border border-amber-500/20 text-amber-400/70 text-xs">
                            ⚠️ This symptom checker is for informational purposes only. Do not use it as a substitute for professional medical advice.
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
