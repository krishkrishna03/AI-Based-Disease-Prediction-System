import { useState, useRef, useEffect } from "react";
import AppLayout from "../components/AppLayout";
import { predictAPI } from "../services/api";
import { DISEASES } from "../config";
import { Loader2, ChevronDown, ChevronUp, Download } from "lucide-react";
import jsPDF from "jspdf";

function RiskBadge({ risk }) {
    return (
        <span className={{
            High: "badge-red",
            Medium: "badge-amber",
            Low: "badge-green",
        }[risk] || "badge-blue"}>
            {risk === "High" ? "🔴" : risk === "Medium" ? "🟡" : "🟢"} {risk} Risk
        </span>
    );
}

function ResultCard({ result }) {
    const isPos = result.prediction === 1;
    const [showPrec, setShowPrec] = useState(true);
    const [showExpl, setShowExpl] = useState(true);

    const downloadPDF = () => {
        const doc = new jsPDF();
        doc.setFont("helvetica", "bold");
        doc.setFontSize(18);
        doc.text("MediPredict — Prediction Report", 14, 20);
        doc.setFontSize(11);
        doc.setFont("helvetica", "normal");
        doc.text(`Disease: ${result.disease}`, 14, 35);
        doc.text(`Result: ${result.result}`, 14, 43);
        doc.text(`Confidence: ${result.probability}%`, 14, 51);
        doc.text(`Risk Level: ${result.risk_level}`, 14, 59);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 67);
        doc.setFont("helvetica", "bold");
        doc.text("Summary:", 14, 78);
        doc.setFont("helvetica", "normal");
        const lines = doc.splitTextToSize(result.message, 180);
        doc.text(lines, 14, 86);

        if (result.precautions?.length) {
            doc.setFont("helvetica", "bold");
            doc.text("Precautions:", 14, 104);
            doc.setFont("helvetica", "normal");
            result.precautions.forEach((p, i) => {
                doc.text(`• ${p.text}`, 14, 112 + i * 8);
            });
        }
        doc.save(`medipredict-${result.disease.replace(" ", "-")}-${Date.now()}.pdf`);
    };

    return (
        <div className={`card mt-6 border-l-4 animate-fade-up ${isPos ? "border-l-red-500" : "border-l-emerald-500"}`}>
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                    <span className="text-3xl">{isPos ? "⚠️" : "✅"}</span>
                    <div>
                        <h3 className={`font-display font-bold text-xl ${isPos ? "text-red-400" : "text-emerald-400"}`}>
                            {result.result}
                        </h3>
                        <p className="text-gray-500 text-sm">{result.disease} Prediction</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <RiskBadge risk={result.risk_level} />
                    <button onClick={downloadPDF} className="btn-ghost text-xs border border-gray-700">
                        <Download size={14} /> PDF
                    </button>
                </div>
            </div>

            {/* Probability bar */}
            <div className="mb-4">
                <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                    <span>Prediction Confidence</span>
                    <span className="font-semibold text-white">{result.probability}%</span>
                </div>
                <div className="h-2.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full prob-bar-fill ${isPos ? "bg-gradient-to-r from-amber-500 to-red-500" : "bg-gradient-to-r from-teal-500 to-emerald-500"}`}
                        style={{ width: `${result.probability}%` }}
                    />
                </div>
            </div>

            {/* Message */}
            <div className="p-3.5 rounded-xl bg-gray-800/50 border border-gray-700/50 text-sm text-gray-400 mb-4">
                📋 {result.message}
            </div>

            {/* AI Explanations */}
            {result.explanations?.length > 0 && (
                <div className="mb-4">
                    <button
                        onClick={() => setShowExpl(!showExpl)}
                        className="flex items-center gap-2 text-sm font-semibold text-purple-400 mb-3 hover:text-purple-300"
                    >
                        🧠 AI Explanation — Key Contributing Factors
                        {showExpl ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                    {showExpl && (
                        <div className="grid gap-2">
                            {result.explanations.map((e) => (
                                <div key={e.feature} className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/40 border border-gray-700/40">
                                    <div className="flex-1">
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="font-medium text-gray-300">{e.feature}</span>
                                            <span className="text-gray-500">value: {e.value} • {e.importance_pct}%</span>
                                        </div>
                                        <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-purple-500"
                                                style={{ width: `${Math.min(e.importance_pct * 4, 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${e.impact === "High" ? "bg-red-500/15 text-red-400" :
                                            e.impact === "Medium" ? "bg-amber-500/15 text-amber-400" : "bg-gray-700 text-gray-400"
                                        }`}>{e.impact}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Precautions */}
            {result.precautions?.length > 0 && (
                <div>
                    <button
                        onClick={() => setShowPrec(!showPrec)}
                        className={`flex items-center gap-2 text-sm font-semibold mb-3 hover:opacity-80 ${isPos ? "text-amber-400" : "text-emerald-400"}`}
                    >
                        {isPos ? "🛡️" : "💡"} {isPos ? "Recommended Precautions" : "Preventive Health Tips"}
                        {showPrec ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                    {showPrec && (
                        <ul className="grid gap-2">
                            {result.precautions.map((p, i) => (
                                <li
                                    key={i}
                                    className="flex items-start gap-3 p-3 rounded-xl bg-gray-800/30 border border-gray-700/30 text-sm text-gray-400 hover:border-gray-600 transition-colors animate-slide-in"
                                    style={{ animationDelay: `${i * 50}ms` }}
                                >
                                    <span className="text-base flex-shrink-0">{p.icon}</span>
                                    {p.text}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}

function DiseaseForm({ disease }) {
    const { fields, endpoint } = disease;
    const initValues = () => Object.fromEntries(fields.map((f) => [f.name, f.options ? f.options[0].value : ""]));
    const [values, setValues] = useState(initValues);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const resultRef = useRef(null);

    useEffect(() => {
        setValues(initValues());
        setResult(null);
        setError(null);
    }, [disease.key]);

    useEffect(() => {
        if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, [result]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setResult(null); setError(null);
        const payload = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, parseFloat(v)]));
        try {
            const res = await predictAPI[disease.key](payload);
            setResult(res.data);
        } catch (err) {
            setError(err.response?.data?.error || "Prediction failed. Is the backend running?");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            {/* Disclaimer */}
            <div className="flex gap-2 p-3 rounded-xl bg-amber-500/8 border border-amber-500/20 text-amber-400/80 text-xs mb-5">
                ⚠️ <span><strong>Medical Disclaimer:</strong> This tool is for educational purposes only and is not a substitute for professional medical advice.</span>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {fields.map((field) => (
                        <div key={field.name}>
                            <label className="label">{field.label}</label>
                            {field.hint && <p className="text-gray-600 text-xs mb-1">{field.hint}</p>}
                            {field.type === "select" ? (
                                <select
                                    className="input"
                                    name={field.name}
                                    value={values[field.name]}
                                    onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                                    required
                                >
                                    {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                </select>
                            ) : (
                                <input
                                    className="input"
                                    type="number"
                                    name={field.name}
                                    value={values[field.name]}
                                    onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                                    min={field.min} max={field.max} step={field.step}
                                    placeholder={field.placeholder}
                                    required
                                />
                            )}
                        </div>
                    ))}
                </div>

                <button type="submit" className="btn-primary mt-6 px-8 py-3" disabled={loading}>
                    {loading ? <><Loader2 size={16} className="animate-spin" /> Analyzing…</> : "🔍 Run Prediction"}
                </button>
            </form>

            {error && (
                <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm flex gap-2">
                    ❌ {error}
                </div>
            )}

            <div ref={resultRef}>{result && <ResultCard result={result} />}</div>
        </div>
    );
}

export default function Predict() {
    const diseaseList = Object.values(DISEASES);
    const [active, setActive] = useState(diseaseList[0].key);
    const disease = DISEASES[active];

    return (
        <AppLayout>
            <div className="animate-fade-up">
                <h1 className="font-display font-bold text-3xl text-white mb-1">Disease Predictor</h1>
                <p className="text-gray-500 mb-6">Enter clinical parameters to get an AI-powered risk assessment.</p>

                {/* Disease tabs */}
                <div className="flex gap-3 flex-wrap mb-6">
                    {diseaseList.map((d) => (
                        <button
                            key={d.key}
                            onClick={() => setActive(d.key)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border transition-all duration-200 ${active === d.key
                                    ? d.key === "diabetes"
                                        ? "bg-blue-600/20 border-blue-500/50 text-blue-300"
                                        : d.key === "heart"
                                            ? "bg-red-600/20 border-red-500/50 text-red-300"
                                            : "bg-purple-600/20 border-purple-500/50 text-purple-300"
                                    : "bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-600 hover:text-gray-300"
                                }`}
                        >
                            {d.icon} {d.label}
                            <span className="text-xs opacity-60">({d.accuracy})</span>
                        </button>
                    ))}
                </div>

                <div className="card">
                    <div className="flex items-center gap-3 mb-6">
                        <span className="text-2xl">{disease.icon}</span>
                        <div>
                            <h2 className="font-display font-bold text-xl text-white">{disease.label} Predictor</h2>
                            <p className="text-gray-500 text-sm">{disease.description}</p>
                        </div>
                    </div>
                    <DiseaseForm key={active} disease={disease} />
                </div>
            </div>
        </AppLayout>
    );
}
