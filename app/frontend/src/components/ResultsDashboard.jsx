import React, { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
    ArrowLeft, Download, Activity, AlertTriangle, Pill, Scissors,
    ShieldCheck, Stethoscope, FileText, TestTube, Bug,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import SeverityBadge, { SEVERITY_BAR_COLOR } from "@/components/SeverityBadge";
import { TID } from "@/constants/testIds";

export default function ResultsDashboard({ result, apiBase, onReset }) {
    const [downloading, setDownloading] = useState(false);
    const r = result.report || {};
    const severity = r.severity_level || result.severity || "Normal";
    const confidence = Math.round(r.confidence_score ?? result.confidence ?? 0);

    const downloadPdf = async () => {
        setDownloading(true);
        try {
            const res = await axios.post(
                `${apiBase}/generate_pdf`,
                { report: r, image_b64: result.image_b64 },
                { responseType: "blob" }
            );
            const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
            const a = document.createElement("a");
            a.href = url;
            a.download = `neuroscan_${(r.disease_name || "report").replace(/\s+/g, "_").toLowerCase()}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            toast.success("PDF report downloaded");
        } catch (e) {
            toast.error("PDF download failed", { description: e.message });
        } finally {
            setDownloading(false);
        }
    };

    return (
        <div data-testid={TID.resultsDashboard} className="fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <button
                    data-testid={TID.scanAnotherBtn}
                    onClick={onReset}
                    className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 font-semibold"
                >
                    <ArrowLeft size={16} /> Scan another image
                </button>
                <Button
                    data-testid={TID.downloadPdfBtn}
                    onClick={downloadPdf}
                    disabled={downloading}
                    className="bg-slate-900 hover:bg-slate-800 text-white h-10 rounded-lg"
                >
                    <Download size={16} className="mr-2" />
                    {downloading ? "Generating PDF…" : "Download PDF Report"}
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 stagger">
                {/* LEFT: Image + summary */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
                        <div className="relative aspect-[4/3] bg-slate-900 scan-grid">
                            {result.image_b64 && (
                                <img
                                    src={`data:image/*;base64,${result.image_b64}`}
                                    alt="scan"
                                    className="absolute inset-0 w-full h-full object-contain"
                                />
                            )}
                            <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[10px] mono text-white/80 uppercase tracking-widest">
                                <span>scan · {result.filename || "uploaded"}</span>
                                <span className="px-1.5 py-0.5 bg-black/40 rounded">live</span>
                            </div>
                        </div>
                        <div className="p-5">
                            <SeverityBadge level={severity} />
                            <h2
                                data-testid={TID.diseaseTitle}
                                className="text-3xl font-extrabold tracking-tight text-slate-900 mt-3"
                            >
                                {r.disease_name || result.disease}
                            </h2>
                            <div className="text-xs text-slate-500 mono mt-1">
                                {r.scan_type || "Medical Imaging"} ·{" "}
                                {result.model_source === "trained_cnn_efficientnet_b0"
                                    ? "Trained CNN"
                                    : "Heuristic Engine"}
                            </div>

                            <div className="mt-5">
                                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
                                    <span>Confidence</span>
                                    <span className="mono text-slate-900">{confidence}%</span>
                                </div>
                                <div
                                    data-testid={TID.confidenceMeter}
                                    className="h-2 w-full bg-slate-100 rounded-full overflow-hidden"
                                >
                                    <div
                                        className={`h-full ${SEVERITY_BAR_COLOR[severity] || "bg-blue-500"} transition-all`}
                                        style={{ width: `${confidence}%` }}
                                    />
                                </div>
                            </div>

                            {r.class_probabilities && (
                                <div className="mt-5 pt-5 border-t border-slate-100 space-y-2">
                                    <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2">
                                        Class probabilities
                                    </div>
                                    {Object.entries(r.class_probabilities).map(([k, v]) => (
                                        <div key={k} className="flex items-center gap-3 text-xs">
                                            <span className="w-24 text-slate-600">{k}</span>
                                            <div className="flex-1 h-1 bg-slate-100 rounded">
                                                <div
                                                    className="h-full bg-slate-700 rounded"
                                                    style={{ width: `${v}%` }}
                                                />
                                            </div>
                                            <span className="mono text-slate-900 w-10 text-right">{v}%</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <RiskCard risk={r.risk_assessment} virus={r.is_virus_related} />
                </div>

                {/* RIGHT: Report sections */}
                <div className="lg:col-span-8 space-y-5">
                    <Section icon={FileText} title="Diagnostic Summary" testid="diagnosis">
                        <p className="text-slate-700 leading-relaxed">{r.description}</p>
                    </Section>

                    {r.symptoms?.length > 0 && (
                        <Section icon={Activity} title="Common Symptoms" testid="symptoms">
                            <BulletList items={r.symptoms} />
                        </Section>
                    )}

                    {r.causes?.length > 0 && (
                        <Section icon={Bug} title="Causes & Risk Factors" testid="causes">
                            <BulletList items={r.causes} />
                        </Section>
                    )}

                    {r.recommended_tests?.length > 0 && (
                        <Section icon={TestTube} title="Recommended Tests" testid="tests">
                            <BulletList items={r.recommended_tests} />
                        </Section>
                    )}

                    {r.treatment_plan?.medicines?.length > 0 && (
                        <Section icon={Pill} title="Recommended Medicines" testid="medicines">
                            <div className="overflow-hidden rounded-lg border border-slate-200">
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50 text-[10px] uppercase tracking-widest text-slate-500">
                                        <tr>
                                            <th className="text-left p-3 font-bold">Medicine</th>
                                            <th className="text-left p-3 font-bold">Dosage</th>
                                            <th className="text-left p-3 font-bold">Purpose</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {r.treatment_plan.medicines.map((m, i) => (
                                            <tr key={i} className="hover:bg-slate-50">
                                                <td className="p-3 font-semibold text-slate-900">{m.name}</td>
                                                <td className="p-3 text-slate-700 mono text-xs">{m.dosage}</td>
                                                <td className="p-3 text-slate-600">{m.purpose}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Section>
                    )}

                    {r.treatment_plan?.operations?.length > 0 && (
                        <Section icon={Scissors} title="Surgical Options" testid="operations">
                            <div className="grid sm:grid-cols-2 gap-3">
                                {r.treatment_plan.operations.map((op, i) => (
                                    <div key={i} className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                                        <div className="font-semibold text-slate-900 text-sm">{op.name}</div>
                                        <div className="text-xs text-slate-600 mt-1">{op.when_required}</div>
                                        <div className={`inline-block mt-2 text-[10px] mono px-2 py-0.5 rounded ${
                                            op.risk_level === "High"
                                                ? "bg-red-100 text-red-700"
                                                : op.risk_level === "Medium"
                                                    ? "bg-amber-100 text-amber-700"
                                                    : "bg-emerald-100 text-emerald-700"
                                        }`}>
                                            RISK · {op.risk_level?.toUpperCase()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Section>
                    )}

                    {r.treatment_plan?.therapy?.length > 0 && (
                        <Section icon={Stethoscope} title="Adjuvant Therapy" testid="therapy">
                            <BulletList items={r.treatment_plan.therapy} />
                        </Section>
                    )}

                    {r.precautions?.length > 0 && (
                        <Section icon={ShieldCheck} title="Precautions" testid="precautions">
                            <BulletList items={r.precautions} />
                        </Section>
                    )}

                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 flex gap-3">
                        <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                        <p>{r.disclaimer}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Section({ icon: Icon, title, testid, children }) {
    return (
        <section
            data-testid={`${TID.reportSection}-${testid}`}
            className="rounded-2xl bg-white border border-slate-200 p-5 lg:p-6 shadow-sm"
        >
            <header className="flex items-center gap-2.5 mb-4 pb-3 border-b border-slate-100">
                <div className="h-8 w-8 rounded-md bg-blue-50 text-blue-700 grid place-items-center">
                    <Icon size={16} />
                </div>
                <h3 className="font-bold text-slate-900 text-lg tracking-tight">{title}</h3>
            </header>
            {children}
        </section>
    );
}

function BulletList({ items }) {
    return (
        <ul className="space-y-2.5">
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                    <span>{item}</span>
                </li>
            ))}
        </ul>
    );
}

function RiskCard({ risk, virus }) {
    if (!risk) return null;
    return (
        <div className="rounded-2xl bg-slate-900 text-white p-5 shadow-sm">
            <div className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-bold mb-3">
                Risk Assessment
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
                <Metric label="Life Risk" value={risk.life_risk} />
                <Metric label="Urgency" value={risk.urgency} />
            </div>
            <div className="text-sm text-slate-200 leading-relaxed border-t border-slate-700 pt-3">
                {risk.prognosis}
            </div>
            {virus && (
                <div className="mt-4 pt-3 border-t border-slate-700">
                    <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">
                        Viral Etiology
                    </div>
                    <div className="text-sm text-slate-200">
                        <span className={`font-bold ${virus.value ? "text-red-300" : "text-emerald-300"}`}>
                            {virus.value ? "Yes" : "No"}
                        </span>
                        {" — "}
                        {virus.explanation}
                    </div>
                </div>
            )}
        </div>
    );
}

function Metric({ label, value }) {
    return (
        <div className="rounded-lg bg-slate-800/60 p-3">
            <div className="text-[10px] uppercase tracking-widest text-slate-400">{label}</div>
            <div className="font-bold text-base mt-1">{value || "—"}</div>
        </div>
    );
}