import React, { useCallback, useRef, useState } from "react";
import { UploadCloud, ImageIcon, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TID } from "@/constants/testIds";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/bmp"];

export default function UploadZone({ onSubmit }) {
    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [dragOver, setDragOver] = useState(false);
    const [error, setError] = useState("");
    const inputRef = useRef(null);

    const accept = useCallback((f) => {
        if (!f) return;
        if (!ACCEPTED.includes(f.type)) {
            setError("Please upload JPG, PNG, WEBP or BMP files only.");
            return;
        }
        if (f.size > 12 * 1024 * 1024) {
            setError("File exceeds 12 MB.");
            return;
        }
        setError("");
        setFile(f);
        setPreviewUrl(URL.createObjectURL(f));
    }, []);

    const onDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        accept(e.dataTransfer.files?.[0]);
    };

    const clear = () => {
        setFile(null);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setError("");
    };

    return (
        <div className="space-y-4">
            {!file && (
                <div
                    data-testid={TID.uploadDropzone}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={onDrop}
                    onClick={() => inputRef.current?.click()}
                    className={`relative cursor-pointer rounded-2xl border-2 border-dashed transition-all p-12 lg:p-16 text-center bg-white ${
                        dragOver
                            ? "border-blue-500 bg-blue-50/60"
                            : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"
                    }`}
                >
                    <input
                        ref={inputRef}
                        data-testid={TID.uploadInput}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => accept(e.target.files?.[0])}
                    />
                    <div className="mx-auto w-16 h-16 rounded-2xl bg-slate-900 text-white grid place-items-center mb-5">
                        <UploadCloud size={28} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">
                        Drop a medical scan here
                    </h3>
                    <p className="text-sm text-slate-500 mt-1.5">
                        or{" "}
                        <span className="text-blue-600 font-semibold underline-offset-2 hover:underline">
                            browse from your device
                        </span>
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[10px] uppercase tracking-[0.18em] text-slate-400">
                        <span className="px-2 py-1 rounded bg-slate-100">Brain MRI</span>
                        <span className="px-2 py-1 rounded bg-slate-100">Chest X-Ray</span>
                        <span className="px-2 py-1 rounded bg-slate-100">CT Scan</span>
                        <span className="px-2 py-1 rounded bg-slate-100">JPG · PNG · WEBP</span>
                    </div>
                    {error && (
                        <div className="mt-4 text-sm text-red-600 font-medium">{error}</div>
                    )}
                </div>
            )}

            {file && previewUrl && (
                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm fade-in">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <ImageIcon size={16} className="text-blue-600" />
                            <span className="font-semibold text-slate-800">Preview</span>
                            <span className="text-xs text-slate-500 mono truncate max-w-[260px]">
                                {file.name} · {(file.size / 1024).toFixed(0)} KB
                            </span>
                        </div>
                        <button
                            data-testid={TID.uploadClearBtn}
                            onClick={clear}
                            className="text-slate-500 hover:text-slate-900 p-1 rounded hover:bg-slate-100"
                        >
                            <X size={16} />
                        </button>
                    </div>

                    <div
                        data-testid={TID.uploadPreview}
                        className="relative rounded-xl overflow-hidden bg-slate-900 aspect-[4/3] grid place-items-center scan-grid"
                    >
                        <img
                            src={previewUrl}
                            alt="scan preview"
                            className="max-h-full max-w-full object-contain"
                        />
                    </div>

                    <Button
                        data-testid={TID.uploadAnalyzeBtn}
                        onClick={() => onSubmit(file)}
                        className="w-full mt-4 h-12 bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold rounded-xl"
                    >
                        <Sparkles size={18} className="mr-2" />
                        Run AI Diagnosis
                    </Button>
                </div>
            )}
        </div>
    );
}