import React from "react";

export default function ProfileSkeleton() {
  return (
    <div className="py-10 text-slate-100 min-h-screen animate-pulse">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Block */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 h-40 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-5 w-1/2">
            <div className="h-20 w-20 bg-slate-800 rounded-full flex-shrink-0"></div>
            <div className="space-y-3 w-full">
              <div className="h-6 bg-slate-800 rounded-lg w-1/3"></div>
              <div className="h-4 bg-slate-850 rounded-lg w-1/2"></div>
            </div>
          </div>
          <div className="w-full md:w-64 bg-slate-950/40 h-20 rounded-xl"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-1 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl h-[400px]"></div>

          {/* Right Column */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl h-44"></div>
            <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl h-64"></div>
          </div>
        </div>

      </div>
    </div>
  );
}
