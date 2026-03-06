import { useState, useRef, useEffect } from "react";
import { API_BASE } from "../config";

export default function PredictionForm({ disease }) {
    const { fields, endpoint, colorClass, badgeClass, icon, label, description } = disease;

    const initValues = () =>
        Object.fromEntries(fields.map((f) => [f.name, f.options ? f.options[0].value : ""]));

    const [values, setValues] = useState(initValues);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const resultRef = useRef(null);

    useEffect(() => {
        setValues(initValues());
        setResult(null);
        setError(null);
        // eslint-disable-next-line
    }, [disease.key]);

    useEffect(() => {
        if (result && resultRef.current) {
            resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [result]);

    const handleChange = (e) =>
        setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setResult(null);
        setError(null);

        const payload = Object.fromEntries(
            Object.entries(values).map(([k, v]) => [k, parseFloat(v)])
        );

        try {
            const res = await fetch(`${API_BASE}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Prediction failed");
            setResult(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const isPositive = result && result.prediction === 1;

    return (
        <section className="predictor-section">
            {/* Header */}
            <div className="section-header">
                <div className={`section-badge ${badgeClass}`}>{icon}</div>
                <div>
                    <h2>{label} Predictor</h2>
                    <p>{description}</p>
                </div>
            </div>

            {/* Disclaimer */}
            <div className="disclaimer">
                <span>⚠️</span>
                <span>
                    <strong>Medical Disclaimer:</strong> This tool is for educational purposes only. It is{" "}
                    <em>not</em> a substitute for professional medical advice, diagnosis, or treatment.
                    Always consult a qualified healthcare provider.
                </span>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} id={`${disease.key}-form`}>
                <div className="form-grid">
                    {fields.map((field) => (
                        <div className="form-group" key={field.name}>
                            <label htmlFor={`${disease.key}-${field.name}`}>{field.label}</label>
                            {field.hint && <span className="hint">{field.hint}</span>}

                            {field.type === "select" ? (
                                <select
                                    id={`${disease.key}-${field.name}`}
                                    name={field.name}
                                    value={values[field.name]}
                                    onChange={handleChange}
                                    required
                                >
                                    {field.options.map((opt) => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    id={`${disease.key}-${field.name}`}
                                    type="number"
                                    name={field.name}
                                    value={values[field.name]}
                                    onChange={handleChange}
                                    min={field.min}
                                    max={field.max}
                                    step={field.step}
                                    placeholder={field.placeholder}
                                    required
                                />
                            )}
                        </div>
                    ))}
                </div>

                <button
                    type="submit"
                    id={`${disease.key}-predict-btn`}
                    className={`predict-btn ${colorClass}`}
                    disabled={loading}
                >
                    {loading ? (
                        <><span className="spinner" /> Analyzing...</>
                    ) : (
                        <>🔍 Run Prediction</>
                    )}
                </button>
            </form>

            {/* Error */}
            {error && (
                <div className="error-alert" role="alert">
                    <span>❌</span>
                    <span>Error: {error}. Make sure the backend server is running on port 5000.</span>
                </div>
            )}

            {/* ── Result Card ── */}
            {result && (
                <div
                    ref={resultRef}
                    className={`result-card ${isPositive ? "positive" : "negative"}`}
                    id="prediction-result"
                >
                    {/* Result header */}
                    <div className="result-header">
                        <div className="result-icon">{isPositive ? "⚠️" : "✅"}</div>
                        <div>
                            <h3>{result.result}</h3>
                            <p>{result.disease} Prediction Result</p>
                        </div>
                        <div style={{ marginLeft: "auto" }}>
                            <span className={`risk-badge risk-${result.risk_level}`}>
                                {result.risk_level === "High" ? "🔴" : result.risk_level === "Medium" ? "🟡" : "🟢"}{" "}
                                {result.risk_level} Risk
                            </span>
                        </div>
                    </div>

                    {/* Probability bar */}
                    <div className="prob-section">
                        <div className="prob-label">
                            <span>Prediction Confidence</span>
                            <span>{result.probability}%</span>
                        </div>
                        <div className="prob-bar">
                            <div className="prob-fill" style={{ width: `${result.probability}%` }} />
                        </div>
                    </div>

                    {/* Summary message */}
                    <div className="result-message">📋 {result.message}</div>

                    {/* ── Precautions Panel ── */}
                    {result.precautions && result.precautions.length > 0 && (
                        <div className="precautions-panel">
                            <div className="precautions-header">
                                <span className="precautions-icon">
                                    {isPositive ? "🛡️" : "💡"}
                                </span>
                                <div>
                                    <h4>
                                        {isPositive
                                            ? `Recommended Precautions — ${result.risk_level} Risk`
                                            : "Preventive Measures & Health Tips"}
                                    </h4>
                                    <p>
                                        {isPositive
                                            ? "Follow these steps closely and consult your healthcare provider."
                                            : "Keep up the good work! These habits will help maintain your health."}
                                    </p>
                                </div>
                            </div>

                            <ul className="precautions-list">
                                {result.precautions.map((item, idx) => (
                                    <li key={idx} className="precaution-item" style={{ animationDelay: `${idx * 60}ms` }}>
                                        <span className="precaution-bullet">{item.icon}</span>
                                        <span className="precaution-text">{item.text}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}
