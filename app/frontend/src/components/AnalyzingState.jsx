import React, { useEffect, useState } from "react";
import { Activity, BrainCircuit, FileSearch, ShieldCheck } from "lucide-react";
import { TID } from "@/constants/testIds";

const STEPS = [
    { label: "Preprocessing image", sub: "Resize · Normalize · Channel align", icon: FileSearch },
    { label: "Extracting features", sub: "EfficientNet feature maps", icon: BrainCircuit },
    { label: "Running diagnosis model", sub: "4-class softmax inference", icon: Activity },
    { label: "Generating clinical report", sub: "Compiling symptoms · treatments · risk", icon: ShieldCheck },
];

export default function AnalyzingState() {
    const [step, setStep] = useState(0);

    useEffect(() => {
        const id = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 700);
        return () => clearInterval(id);
    }, []);

    return (
        <div
            data-testid={TID.analyzingState}
            className="max-w-3xl mx-auto py-12 lg:py-16"
        >
            <div className="rounded-2xl bg-slate-900 text-white p-8 lg:p-10 relative overflow-hidden">
                <div className="absolute inset-0 scan-grid opacity-20" />
                <div className="relative">
                    <div className="flex items-center gap-3 mb-6">
                        <span className="dot-pulse text-emerald-400" />
                        <div className="text-[10px] uppercase tracking-[0.28em] text-emerald-400 mono">
                            AI Analysis in progress
                        </div>
                    </div>
                    <h2 className="text-3xl font-extrabold tracking-tight">
                        Analyzing your scan…
                    </h2>
                    <p className="text-slate-300 mt-2 text-sm">
                        Our diagnostic engine is examining your image. This usually takes
                        about 2 seconds.
                    </p>

                    <div className="mt-8 relative h-48 lg:h-60 rounded-xl border border-slate-700 overflow-hidden bg-slate-950">
                        <div className="absolute inset-0 scan-grid opacity-30" />
                        <div className="absolute inset-0 crosshair" />
                        <div className="scanner-line" />
                    </div>

                    <ul className="mt-8 space-y-3">
                        {STEPS.map((s, i) => {
                            const Icon = s.icon;
                            const isActive = i === step;
                            const isDone = i < step;
                            return (
                                <li
                                    key={s.label}
                                    className={`flex items-center gap-4 p-3 rounded-lg border ${
                                        isActive
                                            ? "bg-blue-500/10 border-blue-400"
                                            : isDone
                                                ? "bg-emerald-500/5 border-emerald-500/30 opacity-80"
                                                : "bg-slate-800/30 border-slate-700 opacity-50"
                                    }`}
                                >
                                    <div className={`h-9 w-9 rounded-md grid place-items-center ${
                                        isActive
                                            ? "bg-blue-500 text-white"
                                            : isDone
                                                ? "bg-emerald-500/20 text-emerald-300"
                                                : "bg-slate-700 text-slate-400"
                                    }`}>
                                        <Icon size={16} />
                                    </div>
                                    <div className="flex-1">
                                        <div className="font-semibold text-sm">{s.label}</div>
                                        <div className="text-[11px] text-slate-400 mono mt-0.5">
                                            {s.sub}
                                        </div>
                                    </div>
                                    <div className={`text-xs mono ${
                                        isDone
                                            ? "text-emerald-400"
                                            : isActive
                                                ? "text-blue-300"
                                                : "text-slate-500"
                                    }`}>
                                        {isDone ? "DONE" : isActive ? "RUNNING" : "QUEUED"}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </div>
    );
}