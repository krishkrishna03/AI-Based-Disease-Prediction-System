import { useState } from "react";
import AppLayout from "../components/AppLayout";
import { hospitalsAPI } from "../services/api";
import { MapPin, Loader2, Phone, Globe, Navigation } from "lucide-react";

export default function Hospitals() {
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searched, setSearched] = useState(false);
    const [radius, setRadius] = useState(5000);

    const find = () => {
        setLoading(true); setError(null); setSearched(false);
        if (!navigator.geolocation) {
            setError("Geolocation is not supported by your browser.");
            setLoading(false);
            return;
        }
        navigator.geolocation.getCurrentPosition(
            async ({ coords }) => {
                try {
                    const res = await hospitalsAPI.nearby(coords.latitude, coords.longitude, radius);
                    setHospitals(res.data.hospitals || []);
                    setSearched(true);
                } catch (e) {
                    setError("Could not fetch hospitals. The map service may be temporarily unavailable.");
                } finally {
                    setLoading(false);
                }
            },
            () => {
                setError("Location permission denied. Please allow location access and try again.");
                setLoading(false);
            }
        );
    };

    return (
        <AppLayout>
            <div className="max-w-3xl animate-fade-up">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-rose-500/15 flex items-center justify-center">
                        <MapPin size={20} className="text-rose-400" />
                    </div>
                    <div>
                        <h1 className="font-display font-bold text-3xl text-white">Find Nearby Hospitals</h1>
                        <p className="text-gray-500 text-sm">Locate hospitals and clinics near your current location</p>
                    </div>
                </div>

                <div className="card mb-5">
                    <div className="flex items-end gap-4 flex-wrap">
                        <div className="flex-1 min-w-[160px]">
                            <label className="label">Search radius</label>
                            <select className="input" value={radius} onChange={(e) => setRadius(Number(e.target.value))}>
                                <option value={2000}>2 km</option>
                                <option value={5000}>5 km</option>
                                <option value={10000}>10 km</option>
                                <option value={20000}>20 km</option>
                            </select>
                        </div>
                        <button onClick={find} disabled={loading} className="btn-primary px-7 py-2.5 mb-0.5">
                            {loading
                                ? <><Loader2 size={15} className="animate-spin" /> Locating…</>
                                : <><Navigation size={15} /> Find Near Me</>}
                        </button>
                    </div>
                    <p className="text-gray-600 text-xs mt-3">
                        🔒 Location data stays in your browser and is used only for the search. Powered by OpenStreetMap.
                    </p>
                </div>

                {error && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm mb-4">⚠️ {error}</div>
                )}

                {searched && hospitals.length === 0 && (
                    <div className="card text-center py-12 text-gray-500">
                        No hospitals found within {radius / 1000} km of your location.
                    </div>
                )}

                {hospitals.length > 0 && (
                    <>
                        <p className="text-gray-500 text-sm mb-3">{hospitals.length} facilities found</p>
                        <div className="grid gap-3">
                            {hospitals.map((h, i) => (
                                <div key={i} className="card hover:border-gray-700 transition-colors animate-slide-in" style={{ animationDelay: `${i * 40}ms` }}>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-start gap-3 flex-1">
                                            <div className="w-9 h-9 rounded-xl bg-rose-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                                                <MapPin size={16} className="text-rose-400" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-white text-sm">{h.name}</h3>
                                                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 capitalize">{h.type}</span>
                                                {h.address && <p className="text-gray-500 text-xs mt-1">{h.address}</p>}
                                                <div className="flex gap-3 mt-2 flex-wrap">
                                                    {h.phone && (
                                                        <a href={`tel:${h.phone}`} className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300">
                                                            <Phone size={12} /> {h.phone}
                                                        </a>
                                                    )}
                                                    {h.website && (
                                                        <a href={h.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300">
                                                            <Globe size={12} /> Website
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <a
                                            href={h.maps_url}
                                            target="_blank" rel="noreferrer"
                                            className="btn-ghost text-xs border border-gray-700 flex-shrink-0"
                                        >
                                            <MapPin size={13} /> Directions
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    );
}
