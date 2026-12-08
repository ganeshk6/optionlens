
"use client";

import { useRef, useState } from "react";
import {
    Upload,
    FileSpreadsheet,
    X,
    AlertCircle,
} from "lucide-react";

interface CsvUploadProps {
    onFileSelect: (file: File | null) => void;
}

const CsvUpload = ({ onFileSelect }: CsvUploadProps) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState("");

    const handleFile = (file?: File) => {
        if (!file) return;

        if (!file.name.toLowerCase().endsWith(".csv")) {
            setError("Please select a valid CSV file.");
            setSelectedFile(null);
            onFileSelect(null);
            return;
        }

        setError("");
        setSelectedFile(file);
        onFileSelect(file);
    };

    const handleRemove = () => {
        setSelectedFile(null);
        setError("");
        onFileSelect(null);

        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };

    return (
        <div>
            <div
                onDragOver={(event) => {
                    event.preventDefault();
                    setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(event) => {
                    event.preventDefault();
                    setIsDragging(false);
                    handleFile(event.dataTransfer.files[0]);
                }}
                className={`rounded-xl border-2 border-dashed p-8 text-center transition sm:p-12 ${
                    isDragging
                        ? "border-blue-500 bg-blue-500/5"
                        : "border-zinc-700 hover:border-zinc-600"
                }`}
            >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                    <Upload size={26} />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-white">
                    Upload Option Chain CSV
                </h3>

                <p className="mt-2 text-sm text-zinc-400">
                    Drag and drop your CSV file here, or browse files
                </p>

                <input
                    ref={inputRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={(event) => handleFile(event.target.files?.[0])}
                />

                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500"
                >
                    Browse Files
                </button>

                <p className="mt-4 text-xs text-zinc-500">
                    Supported format: CSV
                </p>
            </div>

            {error && (
                <div className="mt-4 flex items-center gap-2 text-sm text-red-400">
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}

            {selectedFile && (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <FileSpreadsheet
                            size={22}
                            className="shrink-0 text-green-400"
                        />

                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-white">
                                {selectedFile.name}
                            </p>

                            <p className="text-xs text-zinc-500">
                                {(selectedFile.size / 1024).toFixed(2)} KB
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleRemove}
                        aria-label="Remove selected file"
                        className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-red-400"
                    >
                        <X size={18} />
                    </button>
                </div>
            )}
        </div>
    );
};

export default CsvUpload;
