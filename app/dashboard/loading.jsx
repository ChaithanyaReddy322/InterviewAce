import React from "react";

export default function DashboardSkeleton() {
  return (
    <div className="py-8 text-slate-100 min-h-screen animate-pulse">
      {/* Welcome Banner Skeleton */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 mb-10 h-44 flex items-center">
        <div className="space-y-3 w-2/3">
          <div className="h-6 bg-slate-800 rounded-lg w-1/3"></div>
          <div className="h-10 bg-slate-800 rounded-lg w-full"></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column Skeleton */}
        <div className="lg:col-span-2 space-y-10">
          <div className="space-y-4">
            <div className="h-7 bg-slate-800 rounded-lg w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-40 bg-slate-900/40 border border-slate-850 rounded-2xl"></div>
              <div className="h-40 bg-slate-900/40 border border-slate-850 rounded-2xl"></div>
            </div>
          </div>
          
          <div className="border-t border-slate-800/60 pt-8 space-y-4">
            <div className="h-7 bg-slate-800 rounded-lg w-1/3"></div>
            <div className="h-44 bg-slate-900/40 border border-slate-850 rounded-2xl"></div>
          </div>
        </div>

        {/* Right Column Skeleton */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl h-64 space-y-4">
            <div className="h-6 bg-slate-800 rounded-lg w-1/2"></div>
            <div className="h-16 bg-slate-950/60 rounded-xl"></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="h-16 bg-slate-950/40 rounded-xl"></div>
              <div className="h-16 bg-slate-950/40 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
