import React, { useState, useEffect } from "react";
import { JobCriteria, AppLanguage } from "../types";
import { dictionary } from "../locales";
import { Bookmark, RefreshCw, Save, BrainCircuit } from "lucide-react";

interface JobCriteriaFormProps {
  criteria: JobCriteria;
  onChange: (updated: JobCriteria) => void;
  lang: AppLanguage;
}

export default function JobCriteriaForm({ criteria, onChange, lang }: JobCriteriaFormProps) {
  const t = dictionary[lang];
  const [profileName, setProfileName] = useState("");
  const [savedProfiles, setSavedProfiles] = useState<JobCriteria[]>([]);
  const [saveMessage, setSaveMessage] = useState("");

  // Load saved profiles from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("hr_screening_profiles");
      if (stored) {
        setSavedProfiles(JSON.parse(stored));
      } else {
        // Seed default template profiles
        const defaults: JobCriteria[] = [
          {
            id: "def-1",
            name: lang === "ar" ? "مطوّر فلوتر (Flutter)" : "Flutter Developer Template",
            title: "Senior Flutter Developer",
            domain: "Software Engineering",
            experience: "3+ years",
            skills: "Flutter, Dart, State Management (Bloc/Provider), Git, API Integration",
            education: "Bachelor in Computer Science or equivalent",
            language: "Good English",
            customText: "Clean code practices, experience building high performance mobile platforms.",
            evaluationLanguage: "Arabic"
          },
          {
            id: "def-2",
            name: lang === "ar" ? "محاسب مالي" : "Financial Accountant Template",
            title: "Financial Accountant",
            domain: "Accounting / Finance",
            experience: "2-4 years",
            skills: "Excel, GAAP, General Ledger, Tax filings, ERP systems",
            education: "BSc in Accounting or similar Finance degree",
            language: "Arabic & Basic English",
            customText: "Detail-oriented, high precision numerical skillsets, active licensed professional.",
            evaluationLanguage: "Arabic"
          }
        ];
        localStorage.setItem("hr_screening_profiles", JSON.stringify(defaults));
        setSavedProfiles(defaults);
      }
    } catch (e) {
      console.warn("Could not load saved profiles:", e);
    }
  }, [lang]);

  const handleFieldChange = (field: keyof JobCriteria, value: any) => {
    onChange({
      ...criteria,
      [field]: value
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) {
      alert(t.profileNameRequired);
      return;
    }

    const newProfile: JobCriteria = {
      ...criteria,
      id: "profile-" + Date.now(),
      name: profileName.trim()
    };

    const updated = [...savedProfiles.filter(p => p.name !== newProfile.name), newProfile];
    setSavedProfiles(updated);
    localStorage.setItem("hr_screening_profiles", JSON.stringify(updated));
    setSaveMessage(t.profileSavedSuccess);
    setProfileName("");

    setTimeout(() => {
      setSaveMessage("");
    }, 4000);
  };

  const handleLoadProfileSelect = (id: string) => {
    if (!id) return;
    const found = savedProfiles.find(p => p.id === id);
    if (found) {
      onChange({ ...found });
    }
  };

  const handleResetForm = () => {
    onChange({
      name: "",
      title: "",
      domain: "",
      experience: "",
      skills: "",
      education: "",
      language: "",
      customText: "",
      evaluationLanguage: lang === "ar" ? "Arabic" : "English"
    });
    setProfileName("");
  };

  return (
    <div id="job-criteria-form-container" className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <h2 id="job-criteria-title-header" className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-indigo-600" />
          <span>{t.criteriaSection}</span>
        </h2>
        <button
          id="btn-reset-form"
          type="button"
          onClick={handleResetForm}
          className="text-xs text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 flex items-center gap-1 font-medium transition duration-150 cursor-pointer"
          title={t.resetFormBtn}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t.resetFormBtn}</span>
        </button>
      </div>

      {/* Profile Selector */}
      <div id="saved-profile-selector" className="bg-slate-50/70 dark:bg-slate-950/50 p-4 rounded-xl space-y-3 border border-slate-100 dark:border-slate-800">
        <label id="label-load-profile" className="block text-xs font-semibold text-slate-600 dark:text-slate-450 uppercase tracking-wider">
          {t.loadProfile}
        </label>
        <div className="relative">
          <select
            id="select-job-profile"
            onChange={(e) => handleLoadProfileSelect(e.target.value)}
            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm rounded-lg py-2 px-3 pr-8 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-600 transition text-slate-900 dark:text-white"
            defaultValue=""
          >
            <option value="" disabled className="dark:bg-slate-800">{t.selectProfile}</option>
            {savedProfiles.map((p) => (
              <option key={p.id} value={p.id} className="dark:bg-slate-800">
                {p.name} - {p.title || `(${p.domain || "Draft"})`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Criteria Form */}
      <div id="criteria-fields-form" className="space-y-4">
        {/* Job Title */}
        <div id="field-group-title">
          <label id="lbl-job-title" className="block text-sm font-medium text-slate-701 dark:text-slate-300 mb-1">
            {t.fieldJobTitle} <span className="text-rose-500">*</span>
          </label>
          <input
            id="input-criteria-title"
            type="text"
            required
            value={criteria.title}
            onChange={(e) => handleFieldChange("title", e.target.value)}
            placeholder={t.placeholderJobTitle}
            className="w-full bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg px-3.5 py-2.5 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
          />
        </div>

        {/* Domain */}
        <div id="field-group-domain">
          <label id="lbl-job-domain" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t.fieldDomain} <span className="text-rose-500">*</span>
          </label>
          <input
            id="input-criteria-domain"
            type="text"
            required
            value={criteria.domain}
            onChange={(e) => handleFieldChange("domain", e.target.value)}
            placeholder={t.placeholderDomain}
            className="w-full bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg px-3.5 py-2.5 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
          />
        </div>

        {/* Experience Required */}
        <div id="field-group-experience">
          <label id="lbl-job-experience" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t.fieldExperience} <span className="text-rose-500">*</span>
          </label>
          <input
            id="input-criteria-experience"
            type="text"
            required
            value={criteria.experience}
            onChange={(e) => handleFieldChange("experience", e.target.value)}
            placeholder={t.placeholderExperience}
            className="w-full bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg px-3.5 py-2.5 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
          />
        </div>

        {/* Core Skills */}
        <div id="field-group-skills">
          <div className="flex justify-between items-center mb-1">
            <label id="lbl-job-skills" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              {t.fieldSkills} <span className="text-rose-500">*</span>
            </label>
          </div>
          <textarea
            id="input-criteria-skills"
            rows={2}
            required
            value={criteria.skills}
            onChange={(e) => handleFieldChange("skills", e.target.value)}
            placeholder={t.placeholderSkills}
            className="w-full bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg px-3.5 py-2.5 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition resize-none"
          />
        </div>

        {/* Education Prefered */}
        <div id="field-group-education">
          <label id="lbl-job-education" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t.fieldEducation}
          </label>
          <input
            id="input-criteria-education"
            type="text"
            value={criteria.education}
            onChange={(e) => handleFieldChange("education", e.target.value)}
            placeholder={t.placeholderEducation}
            className="w-full bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg px-3.5 py-2.5 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
          />
        </div>

        {/* Native Languages Required */}
        <div id="field-group-languages">
          <label id="lbl-job-language" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t.fieldLanguage}
          </label>
          <input
            id="input-criteria-language"
            type="text"
            value={criteria.language}
            onChange={(e) => handleFieldChange("language", e.target.value)}
            placeholder={t.placeholderLanguage}
            className="w-full bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg px-3.5 py-2.5 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
          />
        </div>

        {/* Custom Text/Notes */}
        <div id="field-group-custom">
          <label id="lbl-job-notes" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t.fieldCustomText}
          </label>
          <textarea
            id="input-criteria-custom"
            rows={3}
            value={criteria.customText}
            onChange={(e) => handleFieldChange("customText", e.target.value)}
            placeholder={t.placeholderCustomText}
            className="w-full bg-slate-50/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg px-3.5 py-2.5 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition resize-none"
          />
        </div>

        {/* AI Output Language Selection */}
        <div id="field-group-eval-lang" className="pt-2">
          <label id="lbl-job-eval-lang" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 font-bold">
            {t.fieldEvalLang}
          </label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                id="radio-eval-ar"
                type="radio"
                name="eval-language"
                checked={criteria.evaluationLanguage === "Arabic"}
                onChange={() => handleFieldChange("evaluationLanguage", "Arabic")}
                className="accent-indigo-600 w-4 h-4 cursor-pointer"
              />
              <span className="dark:text-slate-300">العربية (Arabic)</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                id="radio-eval-en"
                type="radio"
                name="eval-language"
                checked={criteria.evaluationLanguage === "English"}
                onChange={() => handleFieldChange("evaluationLanguage", "English")}
                className="accent-indigo-600 w-4 h-4 cursor-pointer"
              />
              <span className="dark:text-slate-300">English</span>
            </label>
          </div>
        </div>
      </div>

      {/* Save Profile Section */}
      <form id="save-profile-form" onSubmit={handleSaveProfile} className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-3">
        <label id="lbl-save-profile-header" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          {t.saveCurrentAsProfile}
        </label>
        <div className="flex gap-2">
          <input
            id="input-profile-save-name"
            type="text"
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            placeholder={t.profileNamePlaceholder}
            className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm rounded-lg px-3 py-2 outline-none focus:bg-white dark:focus:bg-slate-850 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
          />
          <button
            id="btn-save-as-profile"
            type="submit"
            className="bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 p-2 rounded-lg flex items-center justify-center cursor-pointer transition duration-150"
            title={t.saveProfileBtn}
          >
            <Save className="w-5 h-5" />
          </button>
        </div>
        {saveMessage && (
          <p id="profile-save-status" className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold animate-fade-in flex items-center gap-1">
            <Bookmark className="w-3.5 h-3.5" />
            <span>{saveMessage}</span>
          </p>
        )}
      </form>
    </div>
  );
}
