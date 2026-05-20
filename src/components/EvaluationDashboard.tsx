import React, { useState } from "react";
import { CandidateFile, AppLanguage } from "../types";
import { dictionary } from "../locales";
import { 
  Award, 
  Search, 
  ThumbsUp, 
  TrendingUp, 
  X, 
  CheckCircle, 
  AlertTriangle,
  ChevronDown,
  Printer,
  Download,
  Filter,
  Check,
  XCircle,
  Clock
} from "lucide-react";

interface EvaluationDashboardProps {
  files: CandidateFile[];
  lang: AppLanguage;
  onBackToCriteria?: () => void;
}

export default function EvaluationDashboard({ files, lang, onBackToCriteria }: EvaluationDashboardProps) {
  const t = dictionary[lang];
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRecommendation, setSelectedRecommendation] = useState<string>("All");
  const [activeCandidateId, setActiveCandidateId] = useState<string | null>(null);

  // Filter evaluated files
  const evaluatedFiles = files.filter(f => f.status === "success" && f.evaluation);
  const totalEvaluated = evaluatedFiles.length;

  // Search and filter list
  const filteredCandidates = evaluatedFiles.filter(item => {
    const evalData = item.evaluation;
    if (!evalData) return false;
    
    const matchesSearch = evalData.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.name.toLowerCase().includes(searchTerm.toLowerCase());
                          
    if (selectedRecommendation === "All") return matchesSearch;
    
    // Support localized recommendation status
    const recText = evalData.recommendation.toLowerCase();
    
    if (selectedRecommendation === "Strong Recommend") {
      return matchesSearch && (recText.includes("strong") || recText.includes("ترشيح قوي") || recText.includes("قوي"));
    }
    if (selectedRecommendation === "Interview") {
      return matchesSearch && (recText.includes("interview") || recText.includes("مقابلة"));
    }
    if (selectedRecommendation === "Review Later") {
      return matchesSearch && (recText.includes("review") || recText.includes("لاحق") || recText.includes("لاحقة") || recText.includes("مراجعة"));
    }
    if (selectedRecommendation === "Rejected") {
      return matchesSearch && (recText.includes("reject") || recText.includes("مستبعد") || recText.includes("رفض"));
    }

    return matchesSearch;
  });

  // Automatically select the first candidate's card as active if nothing is selected
  if (filteredCandidates.length > 0 && !activeCandidateId) {
    setActiveCandidateId(filteredCandidates[0].id);
  }

  const activeFile = evaluatedFiles.find(f => f.id === activeCandidateId) || filteredCandidates[0];
  const activeEval = activeFile?.evaluation;

  // Calculate Average score of evaluated CVs
  const averageScore = totalEvaluated > 0 
    ? Math.round(evaluatedFiles.reduce((acc, f) => acc + (f.evaluation?.overallScore || 0), 0) / totalEvaluated)
    : 0;

  // Export to CSV helper
  const exportToCSV = () => {
    if (evaluatedFiles.length === 0) return;
    
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Candidate Name,Overall Score,Experience Match,Skills Match,Education Match,Recommendation,Summary\n";
    
    evaluatedFiles.forEach(f => {
      const ev = f.evaluation;
      if (ev) {
        const cleanSummary = ev.summary.replace(/"/g, '""');
        csvContent += `"${ev.candidateName}",${ev.overallScore},${ev.experienceScore},${ev.skillsScore},${ev.educationScore},"${ev.recommendation}","${cleanSummary}"\n`;
      }
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `CV_Screening_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  // Status pills according to recommendation
  const getRecommendationBadgeClasses = (rec: string) => {
    const text = rec.toLowerCase();
    if (text.includes("strong") || text.includes("قوي") || text.includes("ممتاز")) {
      return "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/30";
    }
    if (text.includes("interview") || text.includes("مقابلة") || text.includes("متوافق")) {
      return "bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-900/30";
    }
    if (text.includes("review") || text.includes("لاحق") || text.includes("مراجعة")) {
      return "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/30";
    }
    return "bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-450 border-rose-200 dark:border-rose-900/30";
  };

  return (
    <div id="evaluation-dashboard-root" className="space-y-6">
      
      {/* Overview Stats Bar */}
      {totalEvaluated > 0 && (
        <div id="dashboard-statistics-header" className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-900 text-white rounded-2xl p-6 shadow-sm border border-slate-850 dark:border-slate-800">
          <div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{t.scoreStats}</p>
            <div className="flex items-baseline gap-2 mt-2">
              <span id="stat-avg-score" className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300">
                {averageScore}%
              </span>
              <span className="text-slate-400 text-xs text-indigo-200">/ 100%</span>
            </div>
            
            {/* Elegant visual progress bar */}
            <div className="w-full bg-slate-800 rounded-full h-1.5 mt-3">
              <div 
                className="bg-indigo-400 h-1.5 rounded-full transition-all duration-500" 
                style={{ width: `${averageScore}%` }}
              ></div>
            </div>
          </div>

          <div className="md:border-l md:border-r border-slate-800 md:px-6">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
              {lang === "ar" ? "السير الذاتية التي تم تقييمها" : "Evaluated CVs Count"}
            </p>
            <p id="stat-total-cvs" className="text-4xl font-black mt-2 text-white">
              {totalEvaluated} <span className="text-sm font-normal text-slate-400">{lang === "ar" ? "مرشحين" : "Candidates"}</span>
            </p>
            <p className="text-xs text-indigo-300 mt-2 flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>{lang === "ar" ? "جاهز للمراجعة واتخاذ القرار" : "Ready for human final evaluation"}</span>
            </p>
          </div>

          <div className="flex flex-col justify-between">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
              {lang === "ar" ? "خيارات التصدير وإعداد التقارير" : "Report & Export Management"}
            </p>
            <div className="flex gap-2.5 mt-3">
              <button
                id="btn-export-csv"
                onClick={exportToCSV}
                className="bg-slate-800 hover:bg-slate-705 text-white text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-2 border border-slate-700 hover:border-slate-600 transition cursor-pointer flex-1 justify-center bg-slate-800 hover:bg-slate-750"
              >
                <Download className="w-4 h-4 text-indigo-400" />
                <span>{t.exportCSVBtn}</span>
              </button>
              <button
                id="btn-print-dashboard"
                onClick={handlePrint}
                className="bg-slate-800 hover:bg-slate-750 text-white text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-2 border border-slate-700 hover:border-slate-600 transition cursor-pointer justify-center"
                title={t.exportPrintBtn}
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Primary Dashboard Grid */}
      {totalEvaluated === 0 ? (
        <div id="empty-results-dashboard-card" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto space-y-4">
          <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8 text-slate-450 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">{t.emptyStateTitle}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-405 leading-relaxed">{t.emptyStateDesc}</p>
          {onBackToCriteria && (
            <button
              id="btn-back-to-specs-empty"
              onClick={onBackToCriteria}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-xl text-xs transition cursor-pointer"
            >
              {t.backToCriteria}
            </button>
          )}
        </div>
      ) : (
        <div id="main-evaluated-candidates-split-panel" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left / Sidebar: List of resumes with overall score badge */}
          <div className="lg:col-span-4 space-y-4">
            {/* Search and Tag filter panel */}
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl shadow-sm space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="input-candidate-search"
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-705 text-slate-900 dark:text-white rounded-xl text-xs py-2.5 gap-2 outline-none focus:bg-white dark:focus:bg-slate-850 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition ${
                    lang === "ar" ? "pr-3 pl-9 text-right" : "pl-9 pr-3 text-left"
                  }`}
                />
              </div>

              {/* Filtering Recommendations */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(["All", "Strong Recommend", "Interview", "Review Later", "Rejected"] as const).map((filterName) => {
                  const isChecked = selectedRecommendation === filterName;
                  let translatedLabel: string = filterName;
                  if (lang === "ar") {
                    if (filterName === "All") translatedLabel = t.filterAll;
                    if (filterName === "Strong Recommend") translatedLabel = t.filterStrongRecommend;
                    if (filterName === "Interview") translatedLabel = t.filterInterview;
                    if (filterName === "Review Later") translatedLabel = t.filterReviewLater;
                    if (filterName === "Rejected") translatedLabel = t.filterRejected;
                  }
                  return (
                    <button
                      key={filterName}
                      onClick={() => setSelectedRecommendation(filterName)}
                      className={`text-[10px] font-semibold px-2.5 py-1.5 rounded-lg border transition cursor-pointer ${
                        isChecked
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                          : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                      }`}
                    >
                      {translatedLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Candidate List Scroll */}
            <div id="scrollable-candidate-list" className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {filteredCandidates.length === 0 ? (
                <div className="bg-slate-50 dark:bg-slate-850 p-6 rounded-xl border border-slate-150 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
                  {lang === "ar" ? "لا توجد نتائج مطابقة لمصطلحات البحث والفلترة" : "No candidates match the specified filter."}
                </div>
              ) : (
                filteredCandidates.map((file) => {
                  const ev = file.evaluation!;
                  const isSelected = activeCandidateId === file.id;
                  
                  return (
                    <div
                      id={`candidate-row-card-${file.id}`}
                      key={file.id}
                      onClick={() => setActiveCandidateId(file.id)}
                      className={`p-4 border rounded-2xl cursor-pointer transition flex items-center justify-between text-right ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/20 shadow-xs ring-1 ring-indigo-500"
                          : "border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50/50 dark:hover:bg-slate-850 hover:shadow-sm"
                      } ${lang === "ar" ? "flex-row" : "flex-row-reverse"}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm ${
                            ev.overallScore >= 80 ? "bg-emerald-100 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400" :
                            ev.overallScore >= 65 ? "bg-sky-100 dark:bg-sky-950/30 text-sky-800 dark:text-sky-400" :
                            ev.overallScore >= 50 ? "bg-amber-100 dark:bg-amber-950/30 text-amber-800 dark:text-amber-400" : "bg-rose-100 dark:bg-rose-950/30 text-rose-800 dark:text-rose-400"
                          }`}>
                            {ev.overallScore}%
                          </div>
                        </div>

                        <div className="min-w-0 text-left shrink">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm truncate max-w-[150px]">
                            {ev.candidateName}
                          </h4>
                          <span className={`inline-block border text-[10px] px-2 py-0.5 rounded-md font-semibold mt-1 ${getRecommendationBadgeClasses(ev.recommendation)}`}>
                            {ev.recommendation}
                          </span>
                        </div>
                      </div>

                      <div className="text-right flex flex-col items-end shrink-0">
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono block">
                          {file.name.slice(-16)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right / Content View: Comprehensive score sheets and generated evaluation */}
          <div className="lg:col-span-8">
            {activeFile && activeEval ? (
              <div id="candidate-detail-card" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden animate-fade-in divide-y divide-slate-100 dark:divide-slate-800">
                
                {/* Detail Header */}
                <div className="p-6 bg-slate-50/50 dark:bg-slate-950/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h3 id="detail-candidate-fullname" className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {activeEval.candidateName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                      <span>{lang === "ar" ? "أصل الملف الحركي:" : "Original File Source:"}</span>
                      <strong className="font-mono">{activeFile.name}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t.recommendationTitle}:</span>
                    <span id="detail-badge-decision" className={`border text-xs font-bold px-3 py-1.5 rounded-lg ${getRecommendationBadgeClasses(activeEval.recommendation)}`}>
                      {activeEval.recommendation}
                    </span>
                  </div>
                </div>

                {/* Grid score indicators */}
                <div className="p-6">
                  <h4 className="text-xs font-semibold text-slate-450 dark:text-slate-400 uppercase tracking-widest mb-4">
                    {t.candidateScoreCard}
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {/* Overall Score */}
                    <div id="stat-grid-overall" className="bg-indigo-50/30 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 p-4 rounded-2xl text-center">
                      <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-400 block mb-1">
                        {t.overallFit}
                      </span>
                      <strong className="text-3xl font-extrabold text-indigo-900 dark:text-indigo-200 block">
                        {activeEval.overallScore}%
                      </strong>
                    </div>

                    {/* Experience Score */}
                    <div id="stat-grid-experience" className="bg-emerald-50/30 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 p-4 rounded-2xl text-center">
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 block mb-1">
                        {t.experienceFit}
                      </span>
                      <strong className="text-3xl font-extrabold text-emerald-900 dark:text-emerald-200 block">
                        {activeEval.experienceScore}%
                      </strong>
                    </div>

                    {/* Skills Match */}
                    <div id="stat-grid-skills" className="bg-sky-50/30 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/40 p-4 rounded-2xl text-center">
                      <span className="text-[11px] font-bold text-sky-700 dark:text-sky-450 block mb-1">
                        {t.skillsFit}
                      </span>
                      <strong className="text-3xl font-extrabold text-sky-900 dark:text-sky-200 block">
                        {activeEval.skillsScore}%
                      </strong>
                    </div>

                    {/* Educational Match */}
                    <div id="stat-grid-education" className="bg-amber-50/30 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 p-4 rounded-2xl text-center">
                      <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 block mb-1">
                        {t.educationFit}
                      </span>
                      <strong className="text-3xl font-extrabold text-amber-900 dark:text-amber-200 block">
                        {activeEval.educationScore}%
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Summary block */}
                <div className="p-6 space-y-2">
                  <h4 className="text-xs font-semibold text-slate-400 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-indigo-650 text-indigo-500" />
                    <span>{t.summaryTitle}</span>
                  </h4>
                  <div id="summary-block-text" className="bg-slate-50/70 dark:bg-slate-950/30 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                    {activeEval.summary}
                  </div>
                </div>

                {/* Pros and cons comparison boxes */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Pros (Strengths) */}
                  <div id="pros-column-container" className="space-y-3">
                    <h5 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>{t.prosTitle}</span>
                    </h5>
                    {activeEval.pros && activeEval.pros.length > 0 ? (
                      <ul id="list-candidate-pros" className="space-y-2.5">
                        {activeEval.pros.map((pro, index) => (
                          <li key={index} className="text-xs text-slate-650 dark:text-slate-300 flex items-start gap-2 bg-emerald-50/40 dark:bg-emerald-950/10 p-2.5 rounded-xl border border-emerald-100/30 dark:border-emerald-900/10">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                            <span>{pro}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-450 dark:text-slate-500 italic">None specified</p>
                    )}
                  </div>

                  {/* Cons (Gaps) */}
                  <div id="cons-column-container" className="space-y-3">
                    <h5 className="text-xs font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      <span>{t.consTitle}</span>
                    </h5>
                    {activeEval.cons && activeEval.cons.length > 0 ? (
                      <ul id="list-candidate-cons" className="space-y-2.5">
                        {activeEval.cons.map((con, index) => (
                          <li key={index} className="text-xs text-slate-605 dark:text-slate-300 flex items-start gap-2 bg-rose-50/40 dark:bg-rose-950/10 p-2.5 rounded-xl border border-rose-100/30 dark:border-rose-900/10">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-450 mt-1.5 shrink-0 bg-rose-500"></span>
                            <span>{con}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-slate-450 dark:text-slate-500 italic">None specified</p>
                    )}
                  </div>
                </div>

                {/* Skills Match Overview */}
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Matched Skills */}
                    <div>
                      <h5 className="text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>{t.matchedSkillsTitle}</span>
                      </h5>
                      {activeEval.matchedSkills && activeEval.matchedSkills.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {activeEval.matchedSkills.map((sk, index) => (
                            <span key={index} className="text-xs bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-lg">
                              {sk}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 dark:text-slate-500 italic">None matching requirements detected</p>
                      )}
                    </div>

                    {/* Missing Skills */}
                    <div>
                      <h5 className="text-xs font-bold text-amber-700 dark:text-amber-405 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <span>{t.missingSkillsTitle}</span>
                      </h5>
                      {activeEval.missingSkills && activeEval.missingSkills.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {activeEval.missingSkills.map((sk, index) => (
                            <span key={index} className="text-xs bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 px-2.5 py-1 rounded-lg">
                              {sk}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900/40 inline-block font-semibold">
                          {lang === "ar" ? "كل المهارات المطلوبة متوفرة بالكامل!" : "Perfect match! No required skills missing."}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                {lang === "ar" ? "حدد مرشحاً من القائمة الجانبية لقراءة التقييم بالكامل" : "Select a candidate from the left list block to see full reports."}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
