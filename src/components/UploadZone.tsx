import { useRef, useState } from "react";
import { UploadCloud, FileText, X } from "lucide-react";

export default function UploadZone({
  label, file, onChange,
}: { label: string; file: File | null; onChange: (file: File | null) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFiles(files: FileList | null) {
    if (files && files[0]) onChange(files[0]);
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
      onClick={() => !file && inputRef.current?.click()}
      className={`flex-1 rounded-2xl border-2 border-dashed p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors min-h-[180px] ${
        dragOver ? "border-orange-400 bg-orange-50" : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <input ref={inputRef} type="file" accept="application/pdf,image/*" className="hidden" onChange={(e) => handleFiles(e.target.files)} />
      {!file ? (
        <>
          <div className="h-10 w-10 rounded-full bg-orange-50 flex items-center justify-center">
            <UploadCloud size={20} className="text-orange-500" />
          </div>
          <p className="text-sm font-medium text-gray-800">Upload {label}</p>
          <p className="text-xs text-gray-400">PDF or image, up to 20MB</p>
        </>
      ) : (
        <div className="flex items-center gap-3 w-full bg-gray-50 rounded-xl p-3">
          <FileText size={20} className="text-red-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{file.name}</p>
            <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(0)} KB</p>
          </div>
          <button onClick={(e) => { e.stopPropagation(); onChange(null); }} className="h-6 w-6 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center shrink-0">
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}