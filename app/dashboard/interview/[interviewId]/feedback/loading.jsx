import React from "react";

export default function FeedbackSkeleton() {
  return (
    <div className="p-10 text-slate-100 min-h-screen animate-pulse">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header Banner */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 h-40 flex justify-between items-center">
          <div className="space-y-3 w-1/2">
            <div className="h-7 bg-slate-800 rounded w-1/3"></div>
            <div className="h-5 bg-slate-850 rounded w-2/3"></div>
          </div>
          <div className="h-24 w-28 bg-slate-950/40 rounded-2xl"></div>
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <div className="h-10 bg-slate-800 rounded-lg w-44"></div>
          <div className="h-10 bg-slate-850 rounded-lg w-36"></div>
        </div>

        {/* Strengths / Weaknesses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl h-48"></div>
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl h-48"></div>
        </div>

        {/* Questions list */}
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 bg-slate-905 border border-slate-850 rounded-xl"></div>
          ))}
        </div>

      </div>
    </div>
  );
}
