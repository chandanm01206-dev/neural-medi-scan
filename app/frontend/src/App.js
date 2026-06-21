import React, { useState, useCallback } from "react";
import "@/App.css";
import axios from "axios";
import { Toaster, toast } from "sonner";
import { BrainCircuit } from "lucide-react";
import UploadZone from "@/components/UploadZone";
import AnalyzingState from "@/components/AnalyzingState";
import ResultsDashboard from "@/components/ResultsDashboard";
import HistoryPanel from "@/components/HistoryPanel";
import Footer from "@/components/Footer";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "http://localhost:8000";
const API = `${BACKEND_URL}/api`;

function App() {
    const [view, setView] = useState("upload"); // "upload" | "analyzing" | "results"
    const [result, setResult] = useState(null);
    const [refreshToken, setRefreshToken] = useState(0);

    const handleSubmit = useCallback(async (file) => {
        setView("analyzing");
        const formData = new FormData();
        formData.append("file", file);
        try {
            const { data } = await axios.post(`${API}/predict`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setResult(data);
            setView("results");
            setRefreshToken((t) => t + 1);
            toast.success("Diagnosis complete", {
                description: `${data.disease} detected with ${Math.round(data.confidence)}% confidence`,
            });
        } catch (e) {
            const msg = e.response?.data?.detail || e.message || "Unknown error";
            toast.error("Analysis failed", { description: msg });
            setView("upload");
        }
    }, []);

    const handleReset = useCallback(() => {
        setView("upload");
        setResult(null);
    }, []);

    const handleHistorySelect = useCallback(async (scanId) => {
        try {
            const { data } = await axios.get(`${API}/scans/${scanId}`);
            setResult(data);
            setView("results");
        } catch {
            toast.error("Could not load scan");
        }
    }, []);

    return (
        <div className="min-h-screen flex flex-col">
            <Toaster position="top-right" richColors closeButton />

            {/* Header */}
            <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-slate-900 text-white grid place-items-center">
                            <BrainCircuit size={20} />
                        </div>
                        <div>
                            <h1 className="text-lg font-extrabold text-slate-900 tracking-tight leading-none">
                                NeuroScan AI
                            </h1>
                            <p className="text-[10px] mono text-slate-500 uppercase tracking-widest">
                                Clinical Diagnostic Assistant
                            </p>
                        </div>
                    </div>
                    <div className="text-[10px] mono text-slate-400 uppercase tracking-widest hidden sm:block">
                        AI-Powered Medical Imaging
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-8">
                        {view === "upload" && (
                            <div className="fade-in">
                                <div className="mb-8">
                                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                                        AI Medical Scan Analysis
                                    </h2>
                                    <p className="text-slate-500 mt-2 text-sm max-w-xl">
                                        Upload a brain MRI, chest X-ray, or CT scan for instant
                                        AI-powered diagnostic analysis. Our engine detects Brain
                                        Tumors, Pneumonia, COVID-19, and Normal scans.
                                    </p>
                                </div>
                                <UploadZone onSubmit={handleSubmit} />
                            </div>
                        )}
                        {view === "analyzing" && <AnalyzingState />}
                        {view === "results" && result && (
                            <ResultsDashboard
                                result={result}
                                apiBase={API}
                                onReset={handleReset}
                            />
                        )}
                    </div>
                    <div className="lg:col-span-4">
                        <HistoryPanel
                            apiBase={API}
                            refreshToken={refreshToken}
                            onSelect={handleHistorySelect}
                        />
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}

export default App;
