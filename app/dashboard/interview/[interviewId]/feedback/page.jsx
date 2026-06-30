"use client";
import { db } from "@/utils/db";
import { UserAnswer } from "@/utils/schema";
import { eq } from "drizzle-orm";
import React, { useEffect, useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronsUpDownIcon, Download, FileText, CheckCircle, AlertTriangle, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { jsPDF } from "jspdf";

function Feedback({ params }) {
  const [feedbackList, setFeedbackList] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const router = useRouter();

  useEffect(() => {
    GetFeedBack();
  }, []);

  const GetFeedBack = async () => {
    const result = await db
      .select()
      .from(UserAnswer)
      .where(eq(UserAnswer.mockIdRef, params.interviewId))
      .orderBy(UserAnswer.id);

    setFeedbackList(result);
    if (result.length > 0) {
      let getTotalOfRating = result.reduce((sum, item) => sum + Number(item.rating || 0), 0);
      setAvgRating(Math.round(getTotalOfRating / result.length));
    }
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    
    // Page Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("InterviewAce Pro - AI Feedback Report", 20, 20);

    // Metadata
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Interview Session ID: ${params.interviewId}`, 20, 30);
    doc.text(`Overall Score: ${avgRating} / 10`, 20, 36);
    doc.text(`Date Exported: ${new Date().toLocaleDateString()}`, 20, 42);

    doc.setLineWidth(0.5);
    doc.line(20, 48, 190, 48);

    let y = 58;
    feedbackList.forEach((item, index) => {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      
      const questionLines = doc.splitTextToSize(`Q${index + 1}: ${item.question}`, 170);
      doc.text(questionLines, 20, y);
      y += (questionLines.length * 6);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      
      const userAnsLines = doc.splitTextToSize(`Your Answer: ${item.userAns || 'N/A'}`, 165);
      doc.text(userAnsLines, 25, y);
      y += (userAnsLines.length * 5) + 2;

      const feedbackLines = doc.splitTextToSize(`AI Evaluation: ${item.feedback || 'N/A'}`, 165);
      doc.text(feedbackLines, 25, y);
      y += (feedbackLines.length * 5) + 3;

      doc.setFont("helvetica", "bold");
      doc.text(`Rating: ${item.rating}/10`, 25, y);
      y += 12; // margin before next question
    });

    doc.save(`InterviewAce_Report_${params.interviewId}.pdf`);
  };

  // Compute mock strengths and weaknesses
  const strengths = avgRating >= 8 
    ? ["Structure of responses", "Clarity in code logic", "Confidence"]
    : ["Communication tone", "Punctual answering", "Vocabulary"];
  
  const weaknesses = avgRating >= 8
    ? ["Edge case validation", "Slight pacing variations"]
    : ["Technical depth", "Structural frameworks (e.g. STAR method)", "Optimizing runtime space complexity"];

  return (
    <div className="p-10 text-slate-100 min-h-screen">
      {feedbackList?.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <h2 className="font-bold text-xl text-slate-400 mb-4">No Interview Feedback Record Found</h2>
          <Button onClick={() => router.replace('/dashboard')}>Go Home</Button>
        </div>
      ) : (
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Header Card */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 backdrop-blur-xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
            <div>
              <h2 className="text-3xl font-extrabold text-emerald-500">Congratulations!</h2>
              <h3 className="text-xl font-bold text-slate-200 mt-1">Your Detailed AI Feedback Report</h3>
              <p className="text-slate-400 mt-2 max-w-lg text-sm">
                Review your overall score, detailed breakdown of strong/weak vectors, and customized learning suggestions below.
              </p>
            </div>
            
            <div className="flex flex-col items-center justify-center bg-slate-950/60 border border-slate-800 p-6 rounded-2xl text-center min-w-[150px] shadow-lg">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Overall Score</span>
              <span className={`text-4xl font-extrabold mt-1 ${avgRating < 6 ? 'text-red-500' : 'text-emerald-500'}`}>
                {avgRating}/10
              </span>
              <span className="text-xs text-slate-400 mt-1">Score matches expectations</span>
            </div>
          </div>

          {/* Quick Action Bar */}
          <div className="flex gap-4">
            <Button onClick={handleDownloadPDF} className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-2">
              <Download className="h-4 w-4" /> Download PDF Report
            </Button>
            <Button variant="outline" onClick={() => router.replace('/dashboard')} className="bg-slate-950 border-slate-800 text-slate-300">
              Go to Dashboard
            </Button>
          </div>

          {/* Strengths / Weaknesses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
              <h3 className="text-lg font-bold text-emerald-500 mb-4 flex items-center gap-2">
                <CheckCircle className="h-5 w-5" /> Strong Attributes
              </h3>
              <ul className="space-y-3">
                {strengths.map((str, idx) => (
                  <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
              <h3 className="text-lg font-bold text-amber-500 mb-4 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" /> Recommended Improvements
              </h3>
              <ul className="space-y-3">
                {weaknesses.map((weak, idx) => (
                  <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Learning Resources */}
          <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-indigo-400" /> Recommended Study Material
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <a href="https://leetcode.com" target="_blank" rel="noopener noreferrer" className="p-4 bg-slate-950 hover:bg-slate-950/80 rounded-xl border border-slate-800 block transition">
                <p className="font-bold text-slate-200 text-sm">LeetCode Solutions</p>
                <p className="text-xs text-slate-500 mt-1">Practice coding challenges, array structures, and sorting algorithms.</p>
              </a>
              <a href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener noreferrer" className="p-4 bg-slate-950 hover:bg-slate-950/80 rounded-xl border border-slate-800 block transition">
                <p className="font-bold text-slate-200 text-sm">System Design Primer</p>
                <p className="text-xs text-slate-500 mt-1">Polishing architecture designs, scaling, and database indexes.</p>
              </a>
            </div>
          </div>

          {/* Collapsible Questions List */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" /> Question-by-Question Review
            </h3>
            
            {feedbackList.map((item, index) => (
              <Collapsible key={index} className="mt-4 bg-slate-900/40 border border-slate-800/80 rounded-xl overflow-hidden shadow-sm">
                <CollapsibleTrigger className="p-4 bg-slate-950 hover:bg-slate-950/85 text-left flex items-center justify-between gap-6 w-full text-slate-200 font-semibold text-sm">
                  <span>Question #{index + 1}: {item.question}</span>
                  <ChevronsUpDownIcon className="h-5 w-5 text-slate-500 flex-shrink-0" />
                </CollapsibleTrigger>
                
                <CollapsibleContent className="p-5 border-t border-slate-800 bg-slate-900/10 space-y-4">
                  <div className="flex justify-between items-center bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 max-w-xs">
                    <span className="text-xs text-slate-400">Response Rating:</span>
                    <span className="text-sm font-bold text-amber-400">{item.rating} / 10</span>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-bold text-red-400 uppercase tracking-wide">Your Answer:</p>
                    <p className="text-sm text-slate-300 p-3 bg-slate-950 rounded-xl border border-slate-800 select-text leading-relaxed">
                      {item.userAns || "No answer recorded (Skipped)"}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-bold text-emerald-400 uppercase tracking-wide">Expected Solution:</p>
                    <p className="text-sm text-slate-300 p-3 bg-slate-950 rounded-xl border border-slate-800 select-text leading-relaxed">
                      {item.correctAns || "No sample answer defined"}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-bold text-primary uppercase tracking-wide">AI Recommendation & Feedback:</p>
                    <p className="text-sm text-slate-300 p-3 bg-slate-950 rounded-xl border border-slate-800 select-text leading-relaxed">
                      {item.feedback || "No feedback evaluated"}
                    </p>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Feedback;
