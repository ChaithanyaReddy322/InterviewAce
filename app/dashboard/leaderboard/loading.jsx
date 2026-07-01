import React from "react";

export default function LeaderboardSkeleton() {
  return (
    <div className="py-10 text-slate-100 min-h-screen animate-pulse">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header Skeleton */}
        <div className="text-center space-y-3">
          <div className="h-12 w-12 bg-slate-800 rounded-full mx-auto"></div>
          <div className="h-8 bg-slate-800 rounded-lg w-1/2 mx-auto"></div>
          <div className="h-4 bg-slate-850 rounded-lg w-1/3 mx-auto"></div>
        </div>

        {/* Table Skeleton */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="bg-slate-950/80 px-6 py-4 border-b border-slate-800 h-12"></div>
          <div className="divide-y divide-slate-800/40">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div key={idx} className="flex items-center justify-between p-5 px-6">
                <div className="flex items-center gap-4 w-1/3">
                  <div className="h-9 w-9 bg-slate-800 rounded-full flex-shrink-0"></div>
                  <div className="space-y-2 w-full">
                    <div className="h-4 bg-slate-800 rounded w-2/3"></div>
                    <div className="h-3 bg-slate-850 rounded w-1/2"></div>
                  </div>
                </div>
                <div className="flex items-center gap-6 w-1/2 justify-end">
                  <div className="h-8 bg-slate-850 rounded-full w-20"></div>
                  <div className="h-6 bg-slate-850 rounded w-16"></div>
                  <div className="h-6 bg-slate-800 rounded w-20"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
