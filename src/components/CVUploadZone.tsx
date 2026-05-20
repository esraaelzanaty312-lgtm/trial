import React, { useRef, useState } from "react";
import { CandidateFile, AppLanguage } from "../types";
import { dictionary } from "../locales";
import { Upload, FileText, Trash2, CheckCircle2, AlertCircle, RefreshCw, FileCode } from "lucide-react";

interface CVUploadZoneProps {
  files: CandidateFile[];
  onFilesAdded: (newFiles: CandidateFile[]) => void;
  onRemoveFile: (id: string) => void;
  onClearAll: () => void;
  lang: AppLanguage;
  onOpenManualPaste: () => void;
}

export default function CVUploadZone({
  files,
  onFilesAdded,
  onRemoveFile,
  onClearAll,
  lang,
  onOpenManualPaste
}: CVUploadZoneProps) {
  const t = dictionary[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Read added files and convert to base64
  const processFiles = (fileList: FileList) => {
    const rawFiles = Array.from(fileList);
    const addedFiles: CandidateFile[] = rawFiles.map((file) => {
      const id = "cv-" + Date.now() + "-" + Math.random().toString(36).substr(2, 5);
      
      const newFile: CandidateFile = {
        id,
        name: file.name,
        size: file.size,
        type: file.type || (file.name.endsWith(".pdf") ? "application/pdf" : "text/plain"),
        status: "reading"
      };

      // Read file content
      const reader = new FileReader();

      if (file.type.includes("text") || file.name.endsWith(".txt")) {
        reader.onload = (e) => {
          const text = e.target?.result as string;
          onFilesAdded([{
            ...newFile,
            text,
            status: "ready"
          }]);
        };
        reader.onerror = () => {
          onFilesAdded([{
            ...newFile,
            status: "failed",
            error: "Failed to read text file."
          }]);
        };
        reader.readAsText(file);
      } else {
        // PDF or Images (Read as Base64)
        reader.onload = (e) => {
          const result = e.target?.result as string;
          // Extract base64 part
          const base64 = result.split(",")[1];
          onFilesAdded([{
            ...newFile,
            base64,
            status: "ready"
          }]);
        };
        reader.onerror = () => {
          onFilesAdded([{
            ...newFile,
            status: "failed",
            error: "Failed to load binary document."
          }]);
        };
        reader.readAsDataURL(file);
      }

      return newFile;
    });

    // Seed temporary processing files
    onFilesAdded(addedFiles.map(f => ({ ...f, status: "reading" })));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const triggerFileBrowser = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div id="cv-upload-zone-container" className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 id="upload-cv-header-title" className="text-lg font-bold text-slate-800 dark:text-slate-100">
          {t.uploadCVsHeader}
        </h3>
        {files.length > 0 && (
          <button
            id="btn-clear-all"
            type="button"
            onClick={onClearAll}
            className="text-xs text-rose-500 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 font-semibold transition cursor-pointer"
          >
            {t.clearAll}
          </button>
        )}
      </div>

      {/* Drag & Drop Frame */}
      <div
        id="cv-drag-and-drop-board"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerFileBrowser}
        className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 scale-[0.99]"
            : "border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 bg-slate-50/50 dark:bg-slate-900/10 hover:bg-slate-50 dark:hover:bg-slate-900/30"
        }`}
      >
        <input
          id="input-cv-hidden-files"
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          accept=".pdf,.txt,.png,.jpeg,.jpg"
          className="hidden"
        />
        <div className="bg-white dark:bg-slate-800 p-4 rounded-full shadow-sm border border-slate-100 dark:border-slate-700 mb-4 transition group-hover:scale-110">
          <Upload className="w-8 h-8 text-indigo-600 animate-pulse" />
        </div>
        <p id="upload-main-instruction" className="text-sm font-bold text-slate-700 dark:text-slate-200 text-center mb-1">
          {t.uploadAreaTitle}
        </p>
        <p id="upload-sub-instruction" className="text-xs text-slate-500 dark:text-slate-400 text-center max-w-md">
          {t.uploadAreaSubtitle}
        </p>
      </div>

      {/* Direct Manual Input Fallback */}
      <div id="manual-paste-fallback-btn-box" className="flex items-center justify-center py-2 border-t border-b border-dashed border-slate-100 dark:border-slate-800">
        <p id="paste-guideline-text" className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mr-4 font-medium">
          <FileCode className="w-4 h-4 text-indigo-500" />
          <span>{t.directPasteText}</span>
        </p>
        <button
          id="btn-trigger-manual-paste"
          type="button"
          onClick={onOpenManualPaste}
          className="bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-700 hover:border-indigo-300 dark:hover:border-indigo-600 text-xs py-1.5 px-3.5 rounded-lg font-bold transition duration-150 cursor-pointer shadow-sm"
        >
          {t.manualPasteBtn}
        </button>
      </div>

      {/* Uploaded files Grid / List */}
      {files.length > 0 && (
        <div id="uploaded-files-card-list" className="space-y-3">
          <h4 id="uploaded-files-list-badge" className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center justify-between">
            <span>{t.uploadedFilesHeader.replace("{count}", String(files.length))}</span>
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {files.map((file) => (
              <div
                id={`file-card-${file.id}`}
                key={file.id}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg shrink-0">
                    <FileText className="w-5 h-5 text-indigo-500" />
                  </div>
                  <div className="min-w-0">
                    <p id={`file-name-${file.id}`} className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate" title={file.name}>
                      {file.name}
                    </p>
                    <p id={`file-size-${file.id}`} className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Status Badges */}
                  {file.status === "reading" && (
                    <span className="text-[10px] bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 px-2 py-1 rounded-md font-medium flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      {t.statusReading}
                    </span>
                  )}
                  {file.status === "ready" && (
                    <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 px-2 py-1 rounded-md font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {t.statusReady}
                    </span>
                  )}
                  {file.status === "processing" && (
                    <span className="text-[10px] bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-md font-medium flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      {t.statusProcessing}
                    </span>
                  )}
                  {file.status === "success" && (
                    <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded-md font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      {t.statusSuccess}
                    </span>
                  )}
                  {file.status === "failed" && (
                    <span className="text-[10px] bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 px-2 py-1 rounded-md font-medium flex items-center gap-1" title={file.error}>
                      <AlertCircle className="w-3 h-3" />
                      {t.statusFailed}
                    </span>
                  )}

                  {/* Remove CTA */}
                  <button
                    id={`btn-remove-file-${file.id}`}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFile(file.id);
                    }}
                    className="text-slate-400 hover:text-rose-600 dark:text-slate-500 dark:hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
                    title={t.removeFile}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
