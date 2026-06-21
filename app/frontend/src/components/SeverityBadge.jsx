import React from "react";
import { TID } from "@/constants/testIds";

const STYLES = {
    Normal:   { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", dot: "text-emerald-500" },
    Low:      { bg: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-200",    dot: "text-blue-500" },
    Medium:   { bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200",   dot: "text-amber-500" },
    High:     { bg: "bg-red-50",     text: "text-red-700",     border: "border-red-200",     dot: "text-red-500" },
    Critical: { bg: "bg-red-900",    text: "text-red-50",      border: "border-red-950",     dot: "text-red-300" },
};

export default function SeverityBadge({ level, className = "" }) {
    const s = STYLES[level] || STYLES.Normal;
    return (
        <span
            data-testid={TID.severityBadge}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${s.bg} ${s.text} ${s.border} ${className}`}
        >
            <span className={`dot-pulse ${s.dot}`} />
            {level} severity
        </span>
    );
}

export const SEVERITY_BAR_COLOR = {
    Normal: "bg-emerald-500",
    Low: "bg-blue-500",
    Medium: "bg-amber-500",
    High: "bg-red-500",
    Critical: "bg-red-700",
};