import React, { useEffect, useState } from "react";
import axios from "axios";
import { Clock, History } from "lucide-react";
import { TID } from "@/constants/testIds";

const PLACEHOLDER_IMG =
    "https://images.unsplash.com/photo-1711409645921-ef3db0501f96?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MDV8MHwxfHNlYXJjaHwxfHxicmFpbiUyMG1yaSUyMHNjYW4lMjBwcm9mZXNzaW9uYWx8ZW58MHx8fHwxNzgxNjM0OTUxfDA&ixlib=rb-4.1.0&q=85";

const SEV_DOT = {
    Normal: "bg-emerald-500",
    Low: "bg-blue-500",
    Medium: "bg-amber-500",
    High: "bg-red-500",
    Critical: "bg-red-700",
};

export default function HistoryPanel({ apiBase, refreshToken, onSelect }) {
    const [scans, setScans] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancel = false;
        (async () => {
            setLoading(true);
            try {
                const { data } = await axios.get(`${apiBase}/scans?limit=8`);
                if (!cancel) setScans(data);
            } catch {
                if (!cancel) setScans([]);
            } finally {
                if (!cancel) setLoading(false);
            }
        })();
        return () => { cancel = true; };
    }, [apiBase, refreshToken]);

    return (
        <aside
            data-testid={TID.historyPanel}
            className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 sticky top-24"
        >
            <header className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                <div className="h-7 w-7 rounded-md bg-slate-900 text-white grid place-items-center">
                    <History size={14} />
                </div>
                <h3 className="font-bold text-slate-900 tracking-tight">Recent Scans</h3>
                <span className="ml-auto text-[10px] mono text-slate-400 uppercase tracking-widest">
                    {scans.length} total
                </span>
            </header>

            {loading && (
                <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
                    ))}
                </div>
            )}

            {!loading && scans.length === 0 && (
                <div className="text-center py-8 px-3">
                    <div className="mx-auto w-20 h-20 rounded-xl overflow-hidden mb-3 scan-grid bg-slate-100">
                        <img src={PLACEHOLDER_IMG} alt="" className="w-full h-full object-cover opacity-80" />
                    </div>
                    <div className="text-sm font-semibold text-slate-700">No scans yet</div>
                    <div className="text-xs text-slate-500 mt-1">
                        Upload your first image to begin
                    </div>
                </div>
            )}

            <ul className="space-y-2">
                {scans.map((s) => (
                    <li key={s.id}>
                        <button
                            data-testid={TID.historyItem}
                            onClick={() => onSelect(s.id)}
                            className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition text-left"
                        >
                            <div className="h-12 w-12 rounded-md overflow-hidden bg-slate-100 shrink-0">
                                {s.thumbnail_b64 ? (
                                    <img
                                        src={`data:image/*;base64,${s.thumbnail_b64}`}
                                        alt=""
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full scan-grid" />
                                )}
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <span className={`h-2 w-2 rounded-full ${SEV_DOT[s.severity] || "bg-slate-400"}`} />
                                    <div className="font-semibold text-sm text-slate-900 truncate">
                                        {s.disease}
                                    </div>
                                </div>
                                <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                    <Clock size={10} />
                                    <span className="mono">{new Date(s.timestamp).toLocaleString()}</span>
                                </div>
                            </div>
                            <div className="text-xs font-bold mono text-slate-900 shrink-0">
                                {Math.round(s.confidence)}%
                            </div>
                        </button>
                    </li>
                ))}
            </ul>
        </aside>
    );
}