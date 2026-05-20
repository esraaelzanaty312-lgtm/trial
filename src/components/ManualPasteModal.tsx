import React, { useState } from "react";
import { AppLanguage } from "../types";
import { dictionary } from "../locales";
import { X, FileText } from "lucide-react";

interface ManualPasteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddManual: (name: string, content: string) => void;
  lang: AppLanguage;
}

export default function ManualPasteModal({ isOpen, onClose, onAddManual, lang }: ManualPasteModalProps) {
  const t = dictionary[lang];
  const [candidateName, setCandidateName] = useState("");
  const [cvContent, setCvContent] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateName.trim() || !cvContent.trim()) return;
    
    onAddManual(candidateName.trim(), cvContent.trim());
    setCandidateName("");
    setCvContent("");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
      <div 
        id="manual-paste-modal-container"
        className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl shadow-xl flex flex-col overflow-hidden max-h-[90vh] border border-slate-100 dark:border-slate-800"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-800 dark:text-white text-lg">
              {t.manualPasteTitle}
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-250 p-1 rounded-lg transition hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 overflow-y-auto">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.manualPasteDesc}
          </p>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t.manualCandidateName} <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              placeholder="e.g. Esraa Elzanaty"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg px-3.5 py-2.5 outline-none focus:bg-white dark:focus:bg-slate-850 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
            />
          </div>

          <div className="flex-1 min-h-[250px] flex flex-col">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              {t.manualCVContent} <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={12}
              value={cvContent}
              onChange={(e) => setCvContent(e.target.value)}
              placeholder="Paste career history, job experience, main technical skills, education bio here..."
              className="w-full flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg px-3.5 py-2.5 outline-none focus:bg-white dark:focus:bg-slate-850 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition resize-none font-mono text-xs leading-relaxed"
            />
          </div>

          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold px-4 py-2 rounded-lg text-sm transition cursor-pointer"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 rounded-lg text-sm transition cursor-pointer"
            >
              {t.addManualBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
