"use client";
import React from "react";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar
} from "recharts";
import { TrendingUp, Award } from "lucide-react";

export default function AnalyticsCharts({ sessionTrendData, radarData }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Score Progress Trend */}
      <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" /> Score Progress Trend
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sessionTrendData.length > 0 ? sessionTrendData : [{ name: "Start", Score: 0 }]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} />
              <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f1f5f9" }} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="Score" 
                stroke="#4f46e5" 
                strokeWidth={2.5} 
                activeDot={{ r: 8 }} 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Skill Dimensions Breakdown */}
      <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Award className="h-5 w-5 text-indigo-400" /> Skill Dimensions Breakdown
        </h3>
        <div className="h-72 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
              <PolarGrid stroke="#1e293b" />
              <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={11} />
              <PolarRadiusAxis stroke="#94a3b8" angle={30} domain={[0, 100]} fontSize={9} />
              <Radar 
                name="Your Skill Profile" 
                dataKey="value" 
                stroke="#4f46e5" 
                fill="#4f46e5" 
                fillOpacity={0.35} 
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
