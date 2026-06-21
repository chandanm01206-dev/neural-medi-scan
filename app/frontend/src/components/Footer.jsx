import React from "react";
import { ShieldAlert } from "lucide-react";
import { TID } from "@/constants/testIds";

export default function Footer() {
    return (
        <footer
            data-testid={TID.footer}
            className="border-t border-slate-200 bg-white mt-12"
        >
            <div className="max-w-7xl mx-auto px-6 py-8 grid sm:grid-cols-2 gap-4 items-center">
                <div className="flex items-start gap-3">
                    <ShieldAlert size={16} className="text-amber-600 mt-0.5 shrink-0" />
                    <p
                        data-testid={TID.disclaimerFooter}
                        className="text-xs text-slate-600 leading-relaxed max-w-lg"
                    >
                        <span className="font-bold text-slate-900">Medical Disclaimer.</span>{" "}
                        NeuroScan AI provides preliminary, computer-aided diagnostic
                        insights for educational use only. Always consult a certified
                        physician before any clinical decision.
                    </p>
                </div>
                <div className="text-xs mono text-slate-500 sm:text-right">
                    © {new Date().getFullYear()} NeuroScan AI · v1.0.0
                </div>
            </div>
        </footer>
    );
}