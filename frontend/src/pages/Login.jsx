import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Dna, Eye, EyeOff, Loader2 } from "lucide-react";

export default function Login() {
    const [params] = useSearchParams();
    const [tab, setTab] = useState(params.get("tab") === "register" ? "register" : "login");
    const [form, setForm] = useState({ name: "", email: "", password: "", admin_code: "" });
    const [showPwd, setShowPwd] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const { login, register, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) navigate("/dashboard");
    }, [user, navigate]);

    const handleChange = (e) => {
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            if (tab === "login") {
                await login(form.email, form.password);
            } else {
                await register(form.name, form.email, form.password, form.admin_code);
            }
            navigate("/dashboard");
        } catch (err) {
            setError(err.response?.data?.error || "Something went wrong. Check the server is running.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
            {/* mesh bg */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-0 right-1/3 w-96 h-96 bg-blue-600/8 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-purple-600/8 rounded-full blur-3xl" />
            </div>

            <div className="relative w-full max-w-md">
                {/* Brand */}
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex items-center gap-3 group">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <Dna size={22} className="text-white" />
                        </div>
                        <span className="font-display font-bold text-2xl text-white">MediPredict</span>
                    </Link>
                    <p className="text-gray-500 text-sm mt-3">AI-Powered Disease Prediction System</p>
                </div>

                <div className="card shadow-2xl">
                    {/* Tabs */}
                    <div className="flex bg-gray-800 rounded-xl p-1 mb-6">
                        {["login", "register"].map((t) => (
                            <button
                                key={t}
                                onClick={() => { setTab(t); setError(""); }}
                                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${tab === t ? "bg-blue-600 text-white shadow" : "text-gray-400 hover:text-white"
                                    }`}
                            >
                                {t === "login" ? "Sign In" : "Create Account"}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {tab === "register" && (
                            <div>
                                <label className="label">Full Name</label>
                                <input className="input" name="name" placeholder="John Doe" value={form.name} onChange={handleChange} required />
                            </div>
                        )}
                        <div>
                            <label className="label">Email</label>
                            <input className="input" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
                        </div>
                        <div>
                            <label className="label">Password</label>
                            <div className="relative">
                                <input
                                    className="input pr-11"
                                    name="password"
                                    type={showPwd ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={form.password}
                                    onChange={handleChange}
                                    required minLength={6}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPwd(!showPwd)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                                >
                                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>
                        {tab === "register" && (
                            <div>
                                <label className="label">Admin Code <span className="text-gray-600 normal-case font-normal">(optional)</span></label>
                                <input className="input" name="admin_code" placeholder="Leave blank for patient role" value={form.admin_code} onChange={handleChange} />
                            </div>
                        )}

                        {error && (
                            <div className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
                                ⚠️ {error}
                            </div>
                        )}

                        <button type="submit" className="btn-primary w-full justify-center py-3 text-sm" disabled={loading}>
                            {loading ? <><Loader2 size={16} className="animate-spin" /> {tab === "login" ? "Signing in…" : "Creating account…"}</> : tab === "login" ? "Sign In" : "Create Account"}
                        </button>
                    </form>

                    <p className="text-center text-gray-500 text-sm mt-5">
                        {tab === "login"
                            ? <>Don't have an account? <button onClick={() => setTab("register")} className="text-blue-400 hover:text-blue-300 font-medium">Sign up</button></>
                            : <>Already have an account? <button onClick={() => setTab("login")} className="text-blue-400 hover:text-blue-300 font-medium">Sign in</button></>}
                    </p>
                </div>

                <p className="text-center text-gray-600 text-xs mt-6">
                    For educational purposes only. Not medical advice.
                </p>
            </div>
        </div>
    );
}
