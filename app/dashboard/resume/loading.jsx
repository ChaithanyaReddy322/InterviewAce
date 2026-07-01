import React from "react";

export default function ResumeSkeleton() {
  return (
    <div className="py-10 text-slate-100 min-h-screen animate-pulse">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Title Block */}
        <div className="space-y-2">
          <div className="h-9 bg-slate-800 rounded-lg w-1/3"></div>
          <div className="h-4 bg-slate-850 rounded-lg w-1/2"></div>
        </div>

        {/* Drag Drop Skeleton */}
        <div className="bg-slate-900/40 border border-slate-850 p-8 rounded-2xl h-80 flex items-center justify-center">
          <div className="space-y-3 w-1/3 text-center">
            <div className="h-10 w-10 bg-slate-800 rounded-full mx-auto"></div>
            <div className="h-4 bg-slate-800 rounded w-full"></div>
            <div className="h-3 bg-slate-850 rounded w-2/3 mx-auto"></div>
          </div>
        </div>

      </div>
    </div>
  );
}
