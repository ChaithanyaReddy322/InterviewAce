import React from "react";

export default function AnalyticsSkeleton() {
  return (
    <div className="py-10 text-slate-100 min-h-screen animate-pulse">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Title */}
        <div className="space-y-2">
          <div className="h-9 bg-slate-800 rounded-lg w-1/3"></div>
          <div className="h-4 bg-slate-850 rounded-lg w-1/2"></div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl h-28 space-y-3">
              <div className="h-4 bg-slate-800 rounded w-1/2"></div>
              <div className="h-8 bg-slate-800 rounded w-1/3"></div>
            </div>
          ))}
        </div>

        {/* Charts wrapper */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl h-80"></div>
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl h-80"></div>
        </div>
      </div>
    </div>
  );
}
