import React, { useState, useEffect } from "react";
import { JobCriteria, CandidateFile, AppLanguage } from "./types";
import { dictionary } from "./locales";
import JobCriteriaForm from "./components/JobCriteriaForm";
import CVUploadZone from "./components/CVUploadZone";
import ManualPasteModal from "./components/ManualPasteModal";
import EvaluationDashboard from "./components/EvaluationDashboard";
import { 
  FileSearch, 
  HelpCircle, 
  Settings, 
  Globe, 
  Sparkles, 
  ArrowRight, 
  Activity, 
  CheckCircle, 
  AlertCircle,
  Briefcase,
  Sun,
  Moon
} from "lucide-react";

export default function App() {
  const [lang, setLang] = useState<AppLanguage>("ar");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("hr_screening_theme") as "light" | "dark") || "light";
    }
    return "light";
  });

  const [criteria, setCriteria] = useState<JobCriteria>({
    title: "Senior Flutter Developer",
    domain: "Software Engineering",
    experience: "3+ years",
    skills: "Flutter, Dart, State Management (Bloc/Provider/Riverpod), Git, REST APIs",
    education: "Bachelor in Computer Science or similar",
    language: "Good English writing and reading",
    customText: "Prefer candidates with published apps on Google Play Store or App Store.",
    evaluationLanguage: "Arabic"
  });

  const [files, setFiles] = useState<CandidateFile[]>([]);
  const [isManualPasteOpen, setIsManualPasteOpen] = useState(false);
  const [isScreening, setIsScreening] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [hasEvaluated, setHasEvaluated] = useState(false);

  const t = dictionary[lang];

  // Whenever job criteria changes (selected a new profile, or edited fields), reset evaluation cv scores / status to prevent stale matches.
  // This satisfies: "remove cv score if i click to another job" or edit specs.
  useEffect(() => {
    setFiles((prev) => 
      prev.map((f) => {
        if (f.status === "success" || f.status === "failed" || f.status === "processing") {
          return {
            ...f,
            status: "ready",
            evaluation: undefined,
            error: undefined
          };
        }
        return f;
      })
    );
    setHasEvaluated(false);
  }, [
    criteria.title,
    criteria.domain,
    criteria.experience,
    criteria.skills,
    criteria.education,
    criteria.language,
    criteria.customText
  ]);

  // Handle Dark mode toggle
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("hr_screening_theme", theme);
  }, [theme]);

  // Set RTL html dir dynamically
  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  // Handle files adding
  const handleFilesAdded = (newFiles: CandidateFile[]) => {
    // If files has same id OR some files are placeholders for file-reading, update them correctly
    setFiles((prev) => {
      const filtered = prev.filter(p => !newFiles.some(n => n.name === p.name && p.status === "reading"));
      return [...filtered, ...newFiles];
    });
  };

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleClearAll = () => {
    setFiles([]);
    setHasEvaluated(false);
  };

  // Manual copy/paste candidate inclusion
  const handleAddManualCandidate = (name: string, content: string) => {
    const id = "manual-" + Date.now();
    const mockFile: CandidateFile = {
      id,
      name: `${name}_CV.txt`,
      size: content.length,
      type: "text/plain",
      text: content,
      status: "ready"
    };
    setFiles((prev) => [...prev, mockFile]);
  };

  // Submit CV Files + criteria specifications to Express server for AI parsing
  const handleRunScreening = async () => {
    const activeFiles = files.filter(f => f.status === "ready" || f.status === "success" || f.status === "failed");
    if (activeFiles.length === 0) {
      alert(t.noFilesError);
      return;
    }

    setIsScreening(true);
    setBackendError(null);

    // Update state to processing for these specific files
    setFiles(prev => prev.map(f => {
      if (f.status === "ready" || f.status === "failed" || f.status === "success") {
        return { ...f, status: "processing" };
      }
      return f;
    }));

    try {
      // Prepare payload
      const preparedFilesPayload = activeFiles.map(f => ({
        name: f.name,
        type: f.type,
        base64: f.base64,
        text: f.text
      }));

      const res = await fetch("/api/screen", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          files: preparedFilesPayload,
          criteria
        })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP error ${res.status}`);
      }

      const data = await res.json();
      
      // Map results back to files
      setFiles(prev => prev.map(originalFile => {
        const foundResult = data.results?.find((r: any) => r.fileName === originalFile.name);
        if (foundResult) {
          if (foundResult.status === "success") {
            return {
              ...originalFile,
              status: "success",
              evaluation: foundResult.evaluation
            };
          } else {
            return {
              ...originalFile,
              status: "failed",
              error: foundResult.error
            };
          }
        }
        return originalFile;
      }));

      setHasEvaluated(true);
    } catch (err: any) {
      console.error("Screening request failed:", err);
      setBackendError(err.message || "Failed to parse data");
      
      // Set statuses back to failed
      setFiles(prev => prev.map(f => {
        if (f.status === "processing") {
          return { ...f, status: "failed", error: err.message };
        }
        return f;
      }));
    } finally {
      setIsScreening(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col font-sans transition-all duration-150 pb-12 antialiased text-slate-900 dark:text-slate-150">
      
      {/* Dynamic Navigation Header */}
      <header id="app-main-header" className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 sticky top-0 z-40 backdrop-blur-md bg-white/90 dark:bg-slate-900/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2.5 rounded-xl flex items-center justify-center shadow-md shadow-indigo-200 dark:shadow-none">
              <FileSearch className="w-5 h-5" />
            </div>
            <div>
              <h1 id="brand-title" className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <span>{t.appTitle}</span>
                <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-full font-bold uppercase border border-indigo-100 dark:border-indigo-900">AI PRO</span>
              </h1>
              <p id="brand-sub" className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Dark Mode toggle button */}
            <button
              id="btn-theme-toggle"
              type="button"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 p-2 rounded-xl text-slate-705 dark:text-slate-200 flex items-center justify-center transition duration-205 cursor-pointer"
              title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
            >
              {theme === "light" ? <Moon className="w-4 h-4 text-indigo-650" /> : <Sun className="w-4 h-4 text-amber-500" />}
            </button>

            {/* Language Switch Button */}
            <button
              id="btn-lang-toggle"
              type="button"
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 p-2 rounded-xl text-slate-700 dark:text-slate-200 flex items-center gap-1 text-xs font-bold transition duration-200 cursor-pointer"
            >
              <Globe className="w-4 h-4 text-slate-500 font-bold" />
              <span>{lang === "ar" ? "English" : "العربية"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main app space */}
      <main id="app-main-body" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 w-full flex-1">
        
        {/* Alerts & Errors */}
        {backendError && (
          <div id="api-call-error-alert" className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 p-4 rounded-xl text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2.5 max-w-2xl mx-auto mb-6">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block mb-0.5">{lang === "ar" ? "التحذير / خطأ معالجة" : "API Processing Alert"}</span>
              <p className="leading-relaxed">{backendError}</p>
              <p className="mt-2 text-[10px] text-slate-500 leading-normal">
                {lang === "ar" 
                  ? "تأكد من إتاحة GEMINI_API_KEY بشكل صحيح في لوحة Secrets وتثبيت كافة خدمات التطبيق الخلفية." 
                  : "Ensure the GEMINI_API_KEY environment secret is defined accurately in your active workspace Secrets manager."}
              </p>
            </div>
          </div>
        )}

        {/* Dynamic Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Recruitment Standards Specifications Form */}
          <div className="lg:col-span-4 space-y-6">
            <JobCriteriaForm 
              criteria={criteria} 
              onChange={setCriteria} 
              lang={lang} 
            />
          </div>

          {/* RIGHT: Multiple CV Upload Spot & Analytics Results dashboard */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* CV interactive upload spot block */}
            <div id="cv-upload-spot-card" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
              <CVUploadZone
                files={files}
                onFilesAdded={handleFilesAdded}
                onRemoveFile={handleRemoveFile}
                onClearAll={handleClearAll}
                lang={lang}
                onOpenManualPaste={() => setIsManualPasteOpen(true)}
              />

              {/* Action screening CTA */}
              {files.length > 0 && (
                <div id="run-screening-action" className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <p id="api-secrets-warning" className="text-[11px] text-slate-400 dark:text-slate-400 max-w-sm flex items-start gap-1.5 leading-normal">
                    <Sparkles className="w-4 h-4 text-indigo-505 shrink-0 mt-0.5 text-indigo-500" />
                    <span>{t.geminiKeyWarning}</span>
                  </p>
                  
                  <button
                    id="btn-trigger-screen-analysis"
                    type="button"
                    disabled={isScreening || files.filter(f => f.status === "ready").length === 0}
                    onClick={handleRunScreening}
                    className={`font-extrabold text-sm py-3 px-6 rounded-xl transition duration-150 cursor-pointer flex items-center justify-center gap-2 shadow-md ${
                      isScreening
                        ? "bg-indigo-400 text-white cursor-not-allowed"
                        : files.filter(f => f.status === "ready").length === 0
                          ? "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed shadow-none border border-slate-200 dark:border-slate-700"
                          : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100 dark:shadow-none"
                    }`}
                  >
                    <span>{isScreening ? t.screeningInProgress : t.startScreeningBtn}</span>
                    <ArrowRight className={`w-4 h-4 ${lang === "ar" ? "rotate-180" : ""}`} />
                  </button>
                </div>
              )}
            </div>

            {/* Assessment comparisons layout section */}
            <div id="screening-statistics-report-zone">
              <div className="border-b border-indigo-100 dark:border-slate-800 pb-3 mb-6 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-805 dark:text-slate-100 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-indigo-600" />
                  <span>{t.resultsHeader}</span>
                </h3>
              </div>

              <EvaluationDashboard 
                files={files} 
                lang={lang}
                onBackToCriteria={() => {
                  const el = document.getElementById("job-criteria-title-header");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
              />
            </div>

          </div>

        </div>
      </main>

      {/* Manual Input Dialog Overlay */}
      <ManualPasteModal
        isOpen={isManualPasteOpen}
        onClose={() => setIsManualPasteOpen(false)}
        onAddManual={handleAddManualCandidate}
        lang={lang}
      />
    </div>
  );
}
