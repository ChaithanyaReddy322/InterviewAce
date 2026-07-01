"use client";
import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { 
  UploadCloud, 
  FileText, 
  LoaderCircle, 
  CheckCircle, 
  AlertTriangle, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  BrainCircuit,
  Lightbulb,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Code2,
  Award
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { v4 as uuidv4 } from "uuid";
import moment from "moment";
import { useRouter } from "next/navigation";

export default function ResumeAnalyzer() {
  const { user } = useUser();
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [jobRole, setJobRole] = useState("");

  const steps = [
    "Uploading PDF Resume...",
    "Parsing PDF Text...",
    "Extracting Profile Skills...",
    "Calculating ATS Score...",
    "Generating Tailored Mocks...",
    "Finalizing Roadmaps..."
  ];
  const [progressStep, setProgressStep] = useState(steps[0]);

  useEffect(() => {
    let interval;
    if (loading) {
      let idx = 0;
      setProgressStep(steps[0]);
      interval = setInterval(() => {
        idx = (idx + 1) % steps.length;
        setProgressStep(steps[idx]);
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [loading]);


  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
      } else {
        toast.error("Please upload only PDF files.");
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === "application/pdf") {
        setFile(selectedFile);
      } else {
        toast.error("Please upload only PDF files.");
      }
    }
  };

  const analyzeResume = async () => {
    if (!file) {
      toast.error("Please upload a resume first.");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("email", user?.primaryEmailAddress?.emailAddress || "");
      formData.append("jobRole", jobRole);

      const res = await fetch("/api/resume/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setResult(data.analysis);
        toast.success("Resume parsed and analyzed successfully!");
      } else {
        toast.error(data.error || "Failed to analyze resume.");
      }
    } catch (e) {
      console.error(e);
      toast.error("An error occurred during resume analysis.");
    } finally {
      setLoading(false);
    }
  };

  const startInterviewFromResume = async () => {
    if (!result || !result.interviewQuestions) return;
    setLoading(true);
    try {
      const mockId = uuidv4();
      const jobPosition = jobRole || file?.name?.replace(".pdf", "") || "Resume Applied Role";
      
      const resp = await db.insert(MockInterview).values({
        mockId: mockId,
        jsonMockResp: JSON.stringify(result.interviewQuestions),
        jobPosition: jobPosition,
        jobDesc: "Generated directly from uploaded resume details.",
        jobExperience: "Based on Resume",
        createdBy: user?.primaryEmailAddress?.emailAddress || "anonymous",
        createdAt: moment().format("DD-MM-yyyy"),
        company: "Resume Matching Co.",
        difficulty: "Medium",
        interviewType: "Technical",
        duration: 15,
        numQuestions: result.interviewQuestions.length
      }).returning({ mockId: MockInterview.mockId });

      if (resp) {
        toast.success("Custom interview session generated! Redirecting...");
        router.push("/dashboard/interview/" + resp[0].mockId);
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to generate interview session.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-10 min-h-screen text-slate-900 dark:text-slate-100">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <BrainCircuit className="h-8 w-8 text-primary animate-pulse" />
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-primary via-indigo-400 to-indigo-600 bg-clip-text text-transparent">
            AI Resume Analyzer
          </h1>
        </div>
        <p className="text-slate-600 dark:text-slate-400 mb-8 max-w-2xl">
          Upload your PDF resume, specify your target job role to align keywords, and unlock professional ATS diagnostics, checklists, mock sessions, and clear roadmaps.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload card */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl"></div>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-950 dark:text-white">
                <UploadCloud className="h-5 w-5 text-primary" /> Upload Resume
              </h2>

              <div className="mb-4">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">Target Job Role</label>
                <input
                  type="text"
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  placeholder="Ex. Frontend Developer, DevOps"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-950 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-primary transition"
                />
              </div>

              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
                  dragActive
                    ? "border-primary bg-primary/5"
                    : "border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-700 bg-slate-50/40 dark:bg-slate-950/40"
                }`}
                onClick={() => document.getElementById("file-upload").click()}
              >
                <input
                  id="file-upload"
                  type="file"
                  className="hidden"
                  accept=".pdf"
                  onChange={handleFileChange}
                />
                <div className="flex flex-col items-center justify-center gap-2">
                  <FileText className="h-12 w-12 text-slate-500 dark:text-slate-400" />
                  <p className="font-semibold text-slate-700 dark:text-slate-300">
                    {file ? file.name : "Select or drag PDF here"}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-500">Only PDF files up to 5MB</p>
                </div>
              </div>

              {file && (
                <div className="mt-6 flex flex-col gap-2">
                  <Button
                    onClick={analyzeResume}
                    disabled={loading}
                    className="w-full bg-primary hover:bg-primary/95 text-white font-semibold py-2.5 rounded-xl shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle className="animate-spin h-5 w-5" /> {progressStep}
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5 text-yellow-300 animate-pulse" /> Run AI Analysis
                      </>
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setFile(null);
                      setResult(null);
                    }}
                    disabled={loading}
                    className="w-full text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white"
                  >
                    Clear File
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Results Area */}
          <div className="lg:col-span-2">
            {!result ? (
              <div className="h-full min-h-[300px] border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center p-8 bg-slate-50/20 dark:bg-slate-900/20">
                <BrainCircuit className="h-16 w-16 text-slate-400 dark:text-slate-500 mb-4" />
                <h3 className="text-xl font-bold text-slate-700 dark:text-slate-400 mb-1">No Analysis Run Yet</h3>
                <p className="text-slate-500 max-w-sm">
                  Upload your resume in PDF format on the left and click "Run AI Analysis" to view your customized scores and feedback.
                </p>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-8"
              >
                {/* Scores grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* ATS Score card */}
                  <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden flex items-center gap-6">
                    <div className="relative flex items-center justify-center h-24 w-24 flex-shrink-0">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          stroke="currentColor"
                          strokeWidth="8"
                          className="text-slate-200 dark:text-slate-800"
                          fill="transparent"
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          stroke="currentColor"
                          strokeWidth="8"
                          className="text-primary"
                          fill="transparent"
                          strokeDasharray={251.2}
                          strokeDashoffset={251.2 - (251.2 * result.atsScore) / 100}
                        />
                      </svg>
                      <span className="absolute text-2xl font-bold text-slate-950 dark:text-white">
                        {result.atsScore}%
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                        <TrendingUp className="h-5 w-5 text-primary" /> ATS Optimization Score
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Reflects how readable, parseable, and keyword-aligned your resume is for major applicant tracking systems.
                      </p>
                    </div>
                  </div>

                  {/* Resume Score card */}
                  <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden flex items-center gap-6">
                    <div className="relative flex items-center justify-center h-24 w-24 flex-shrink-0">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          stroke="currentColor"
                          strokeWidth="8"
                          className="text-slate-200 dark:text-slate-800"
                          fill="transparent"
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          stroke="currentColor"
                          strokeWidth="8"
                          className="text-emerald-500"
                          fill="transparent"
                          strokeDasharray={251.2}
                          strokeDashoffset={251.2 - (251.2 * result.resumeScore) / 100}
                        />
                      </svg>
                      <span className="absolute text-2xl font-bold text-slate-950 dark:text-white">
                        {result.resumeScore}%
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
                        <CheckCircle className="h-5 w-5 text-emerald-500" /> Overall Resume Score
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Measures layout professionalism, experience impact, action verbs, and alignment with modern recruiter expectations.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Resume Summary Card */}
                {result.resumeSummary && (
                  <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-2.5 flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-primary" /> Profile Executive Summary
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {result.resumeSummary}
                    </p>
                  </div>
                )}

                {/* Score Breakdown Progress Bars */}
                {result.breakdown && (
                  <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-4 flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-primary" /> Weighted Score Breakdown
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                      {Object.entries(result.breakdown).map(([key, value]) => {
                        const maxVal = key === "Skills" || key === "Projects" ? 20 : (key === "Structure" || key === "Experience" ? 15 : 10);
                        const percent = Math.round((value / maxVal) * 100);
                        return (
                          <div key={key} className="space-y-1.5">
                            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                              <span>{key} ({value}/{maxVal})</span>
                              <span>{percent}%</span>
                            </div>
                            <div className="w-full bg-slate-100 dark:bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-200 dark:border-slate-800">
                              <div
                                className="bg-primary h-full rounded-full transition-all duration-500"
                                style={{ width: `${percent}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Strengths & Weaknesses Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Strengths */}
                  <div className="bg-emerald-50 dark:bg-emerald-950/15 backdrop-blur-xl border border-emerald-200 dark:border-emerald-900/30 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mb-3 flex items-center gap-2">
                      👍 Core Strengths
                    </h3>
                    <ul className="flex flex-col gap-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed list-disc list-inside">
                      {result.strengths?.map((str, idx) => (
                        <li key={idx} className="text-slate-800 dark:text-slate-200">{str}</li>
                      )) || <li className="text-slate-800 dark:text-slate-200">Solid foundations in required roles.</li>}
                    </ul>
                  </div>

                  {/* Weaknesses */}
                  <div className="bg-rose-50 dark:bg-rose-950/15 backdrop-blur-xl border border-rose-200 dark:border-rose-900/30 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-lg font-bold text-rose-700 dark:text-rose-400 mb-3 flex items-center gap-2">
                      👎 Weaknesses & Gaps
                    </h3>
                    <ul className="flex flex-col gap-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed list-disc list-inside">
                      {result.weaknesses?.map((weak, idx) => (
                        <li key={idx} className="text-slate-800 dark:text-slate-200">{weak}</li>
                      )) || <li className="text-slate-800 dark:text-slate-200">Lacks optimization for specific targeting.</li>}
                    </ul>
                  </div>
                </div>

                {/* Missing Keywords & Weak Skills */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Missing Keywords */}
                  <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-4 flex items-center gap-2">
                      🎯 Missing Role Keywords
                    </h3>
                    {result.missingKeywords && result.missingKeywords.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {result.missingKeywords.map((kw, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/40 text-indigo-700 dark:text-indigo-300 rounded-full text-xs font-semibold"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500 dark:text-slate-400">Excellent matching! No critical keywords missing for this role.</p>
                    )}
                  </div>

                  {/* Missing Skills */}
                  <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-4 flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-amber-500" /> Missing or Weak Skills Detected
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.missingSkills?.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-xs font-medium hover:border-primary/50 hover:text-slate-950 dark:hover:text-white transition-colors duration-200"
                        >
                          + {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Parsed Candidate Profile (Phase 2) */}
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
                  <h3 className="text-lg font-bold text-slate-950 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800/60 flex items-center gap-2">
                    <BrainCircuit className="h-5 w-5 text-primary" /> Parsed Candidate Profile
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Technologies */}
                    {result.technologies && result.technologies.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Code2 className="h-4 w-4 text-primary" /> Stated Tech Stack
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.technologies.map((tech, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 bg-primary/10 border border-primary/20 text-primary rounded-md text-xs font-semibold"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Skills */}
                    {result.skills && result.skills.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Award className="h-4 w-4 text-emerald-500" /> Stated Skills
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {result.skills.map((skill, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-md text-xs font-semibold"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-6">
                    {/* Experience */}
                    {result.experience && result.experience.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Briefcase className="h-4 w-4 text-indigo-400" /> Professional Experience
                        </h4>
                        <div className="flex flex-col gap-4 border-l border-slate-200 dark:border-slate-800 pl-4 ml-2">
                          {result.experience.map((exp, idx) => (
                            <div key={idx} className="relative space-y-1">
                              {/* Dot */}
                              <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary border-2 border-white dark:border-slate-900"></span>
                              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                                <span className="font-semibold text-sm text-slate-950 dark:text-white">{exp.jobTitle}</span>
                                <span className="text-xs text-slate-500 dark:text-slate-500 font-mono">{exp.duration}</span>
                              </div>
                              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">{exp.company}</p>
                              {exp.description && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">{exp.description}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Projects */}
                    {result.projects && result.projects.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <FolderGit2 className="h-4 w-4 text-purple-400" /> Projects Portfolio
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {result.projects.map((proj, idx) => (
                            <div key={idx} className="bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 space-y-2">
                              <h5 className="font-semibold text-sm text-slate-950 dark:text-white">{proj.title}</h5>
                              {proj.technologies && proj.technologies.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {proj.technologies.map((pt, pIdx) => (
                                    <span key={pIdx} className="px-2 py-0.5 bg-slate-200 dark:bg-slate-900 text-slate-600 dark:text-slate-400 rounded text-[10px] font-semibold">
                                      {pt}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {proj.description && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{proj.description}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Education */}
                    {result.education && result.education.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <GraduationCap className="h-4 w-4 text-amber-500" /> Education History
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {result.education.map((edu, idx) => (
                            <div key={idx} className="flex gap-3 text-xs text-slate-700 dark:text-slate-300">
                              <div className="flex-shrink-0 h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500 font-bold">
                                {edu.year?.substring(0, 4) || "EDU"}
                              </div>
                              <div className="space-y-0.5">
                                <p className="font-semibold text-slate-950 dark:text-white">{edu.degree}</p>
                                <p className="text-slate-500 dark:text-slate-400">{edu.school} {edu.year ? `(${edu.year})` : ""}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Career Advice & Learning Roadmap */}
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-2 flex items-center gap-2">
                      🧭 Target Career Advice
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {result.careerAdvice}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                      🗺️ Step-by-Step Learning Roadmap
                    </h4>
                    <ul className="flex flex-col gap-2.5">
                      {result.learningRoadmap?.map((step, idx) => (
                        <li key={idx} className="flex gap-3 text-sm text-slate-700 dark:text-slate-300">
                          <span className="flex-shrink-0 h-5 w-5 bg-primary/10 dark:bg-primary/20 border border-primary/25 dark:border-primary/40 rounded-full flex items-center justify-center text-[10px] font-bold text-primary">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {result.recommendedCertifications && result.recommendedCertifications.length > 0 && (
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                        🏆 Recommended Certifications & Courses
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {result.recommendedCertifications.map((cert, idx) => (
                          <span
                            key={idx}
                            className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-medium"
                          >
                            🎓 {cert}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Suggestions / Checklist */}
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl">
                  <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-4 flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-500" /> AI Improvement Suggestions Checklist
                  </h3>
                  <ul className="flex flex-col gap-3">
                    {result.improvementSuggestions?.map((suggestion, index) => (
                      <li
                        key={index}
                        className="flex gap-3 text-sm text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800/40 pb-3 last:border-b-0 last:pb-0"
                      >
                        <span className="text-primary font-bold">{index + 1}.</span>
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Custom interview questions */}
                <div className="bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
                        <BrainCircuit className="h-5 w-5 text-indigo-400" /> Resume Mock Questions
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Tailored mock interview questions generated by AI based on your actual work history.
                      </p>
                    </div>
                    <Button
                      onClick={startInterviewFromResume}
                      disabled={loading}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center justify-center gap-2 py-2 px-4 rounded-xl shadow-lg shadow-indigo-600/20"
                    >
                      {loading ? (
                        <>
                          <LoaderCircle className="animate-spin h-5 w-5" /> Starting...
                        </>
                      ) : (
                        <>
                          Start Customized Interview <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="flex flex-col gap-4">
                    {result.interviewQuestions?.map((qObj, index) => (
                      <div
                        key={index}
                        className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 flex flex-col gap-1"
                      >
                        <p className="text-xs text-primary font-bold">QUESTION {index + 1}</p>
                        <p className="text-sm font-semibold text-slate-800 dark:text-white">{qObj.question}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

