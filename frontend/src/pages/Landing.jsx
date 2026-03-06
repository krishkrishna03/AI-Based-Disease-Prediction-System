import { Link } from "react-router-dom";
import { Activity, Stethoscope, Shield, BarChart2, MapPin, Zap, ChevronRight, Dna } from "lucide-react";

const FEATURES = [
    { icon: Activity, color: "text-blue-400", bg: "bg-blue-500/10", title: "3 Disease Models", desc: "Diabetes, Heart Disease, Breast Cancer" },
    { icon: Stethoscope, color: "text-purple-400", bg: "bg-purple-500/10", title: "Symptom Checker", desc: "AI-powered symptom analysis across 8 diseases" },
    { icon: BarChart2, color: "text-emerald-400", bg: "bg-emerald-500/10", title: "Prediction Analytics", desc: "Track your health trends over time" },
    { icon: Shield, color: "text-amber-400", bg: "bg-amber-500/10", title: "AI Explanations", desc: "Understand what drives each prediction" },
    { icon: MapPin, color: "text-rose-400", bg: "bg-rose-500/10", title: "Hospital Finder", desc: "Locate nearby hospitals when risk is high" },
    { icon: Zap, color: "text-cyan-400", bg: "bg-cyan-500/10", title: "Instant Results", desc: "Get predictions in under 2 seconds" },
];

const STATS = [
    { value: "97.4%", label: "Best Accuracy" },
    { value: "3", label: "ML Models" },
    { value: "< 2s", label: "Response Time" },
    { value: "8+", label: "Diseases Covered" },
];

export default function Landing() {
    return (
        <div className="min-h-screen bg-gray-950 text-gray-100">
            {/* Mesh bg */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
            </div>

            {/* Navbar */}
            <nav className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-gray-800/50 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                        <Dna size={18} className="text-white" />
                    </div>
                    <span className="font-display font-bold text-lg">MediPredict</span>
                </div>
                <div className="flex items-center gap-3">
                    <Link to="/login" className="btn-ghost">Sign In</Link>
                    <Link to="/login?tab=register" className="btn-primary">Get Started</Link>
                </div>
            </nav>

            {/* Hero */}
            <section className="relative z-10 text-center px-6 pt-24 pb-16">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-widest mb-6">
                    🤖 AI-Powered Diagnostics
                </span>
                <h1 className="font-display font-black text-5xl md:text-7xl leading-tight mb-6">
                    Intelligent
                    <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                        Disease Prediction
                    </span>
                </h1>
                <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
                    Advanced machine learning models trained on clinical datasets. Get instant risk assessments
                    for Diabetes, Heart Disease, and Cancer — with explanations you can understand.
                </p>
                <div className="flex items-center justify-center gap-4 flex-wrap">
                    <Link to="/login?tab=register" className="btn-primary text-base px-7 py-3 rounded-2xl">
                        Start Free Prediction <ChevronRight size={18} />
                    </Link>
                    <Link to="/login" className="btn-ghost text-base px-7 py-3 rounded-2xl border border-gray-700">
                        Sign In
                    </Link>
                </div>
            </section>

            {/* Stats */}
            <section className="relative z-10 max-w-4xl mx-auto px-6 pb-16">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {STATS.map((s) => (
                        <div key={s.label} className="card text-center">
                            <div className="font-display font-black text-3xl bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                                {s.value}
                            </div>
                            <div className="text-gray-500 text-sm mt-1">{s.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section className="relative z-10 max-w-5xl mx-auto px-6 pb-24">
                <h2 className="font-display font-bold text-3xl text-center mb-10">
                    Everything you need for <span className="text-blue-400">health monitoring</span>
                </h2>
                <div className="grid md:grid-cols-3 gap-5">
                    {FEATURES.map((f) => (
                        <div key={f.title} className="card hover:border-gray-700 transition-colors duration-200 group">
                            <div className={`w-11 h-11 rounded-xl ${f.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                <f.icon size={22} className={f.color} />
                            </div>
                            <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                            <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="relative z-10 text-center pb-24 px-6">
                <div className="max-w-2xl mx-auto card border-blue-500/20 bg-blue-500/5">
                    <h2 className="font-display font-bold text-2xl mb-3">Ready to check your health risk?</h2>
                    <p className="text-gray-400 mb-6">Create a free account and get your first disease prediction in minutes.</p>
                    <Link to="/login?tab=register" className="btn-primary px-8 py-3 text-base rounded-2xl">
                        Create Free Account <ChevronRight size={18} />
                    </Link>
                </div>
            </section>

            <footer className="relative z-10 text-center pb-8 text-gray-600 text-sm border-t border-gray-800/50 pt-6">
                🧬 MediPredict — AI Disease Prediction System &bull; For educational purposes only. Not medical advice.
            </footer>
        </div>
    );
}
