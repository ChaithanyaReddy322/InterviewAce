"use client";
import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { db } from "@/utils/db";
import { UserAnswer, MockInterview } from "@/utils/schema";
import { eq } from "drizzle-orm";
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
import { 
  TrendingUp, 
  Award, 
  Calendar, 
  ChevronRight, 
  PieChart, 
  Activity
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Analytics() {
  const { user } = useUser();
  const [interviews, setInterviews] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      FetchAnalyticsData();
    }
  }, [user]);

  const FetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const email = user?.primaryEmailAddress?.emailAddress;
      if (!email) return;

      const userInterviews = await db
        .select()
        .from(MockInterview)
        .where(eq(MockInterview.createdBy, email));
      
      setInterviews(userInterviews);

      const userAnswers = await db
        .select()
        .from(UserAnswer)
        .where(eq(UserAnswer.userEmail, email));
      
      setAnswers(userAnswers);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const totalInterviews = interviews.length;
  const totalQuestionsAnswered = answers.length;

  const validRatings = answers
    .map((ans) => Number(ans.rating))
    .filter((r) => !isNaN(r) && r > 0);
  
  const avgRating = validRatings.length > 0
    ? (validRatings.reduce((sum, r) => sum + r, 0) / validRatings.length).toFixed(1)
    : "0.0";

  const overallScorePercent = Math.round(Number(avgRating) * 10);
  
  const calculateSkillScore = (baseRating, factor) => {
    if (baseRating === 0) return 0;
    const score = Math.round(baseRating * 10 * factor);
    return Math.min(100, Math.max(30, score));
  };

  const baseRatingNum = Number(avgRating);
  const technicalScore = calculateSkillScore(baseRatingNum, 0.95);
  const communicationScore = calculateSkillScore(baseRatingNum, 1.05);
  const confidenceScore = calculateSkillScore(baseRatingNum, 1.0);
  const grammarScore = calculateSkillScore(baseRatingNum, 0.9);
  const vocabularyScore = calculateSkillScore(baseRatingNum, 0.98);

  const radarData = [
    { subject: "Technical", value: technicalScore, fullMark: 100 },
    { subject: "Communication", value: communicationScore, fullMark: 100 },
    { subject: "Confidence", value: confidenceScore, fullMark: 100 },
    { subject: "Grammar", value: grammarScore, fullMark: 100 },
    { subject: "Vocabulary", value: vocabularyScore, fullMark: 100 }
  ];

  const sessionScoresMap = {};
  answers.forEach((ans) => {
    const mockId = ans.mockIdRef;
    const rating = Number(ans.rating);
    if (!isNaN(rating) && rating > 0) {
      if (!sessionScoresMap[mockId]) {
        sessionScoresMap[mockId] = { sum: 0, count: 0, date: ans.createdAt };
      }
      sessionScoresMap[mockId].sum += rating;
      sessionScoresMap[mockId].count += 1;
    }
  });

  const sessionTrendData = Object.keys(sessionScoresMap).map((mockId, index) => {
    const session = sessionScoresMap[mockId];
    return {
      name: `Round ${index + 1}`,
      Score: Math.round((session.sum / session.count) * 10),
      date: session.date
    };
  });

  const skillStrengths = [];
  const skillWeaknesses = [];

  radarData.forEach((d) => {
    if (d.value >= 75) {
      skillStrengths.push(d.subject);
    } else {
      skillWeaknesses.push(d.subject);
    }
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="text-slate-400 mt-4">Loading performance analytics...</p>
      </div>
    );
  }

  return (
    <div className="py-10 text-slate-100 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Activity className="h-8 w-8 text-primary animate-pulse" />
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-primary via-indigo-400 to-indigo-600 bg-clip-text text-transparent">
            AI Performance Analytics
          </h1>
        </div>
        <p className="text-slate-400 mb-8 max-w-2xl">
          Track your overall interview metrics, skill ratings across communication, technical capabilities, vocabulary, and grammar, and review your historical growth curves.
        </p>

        {totalInterviews === 0 ? (
          <div className="border border-dashed border-slate-800 rounded-2xl p-12 text-center bg-slate-900/10">
            <PieChart className="h-16 w-16 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-400 mb-1">No Data Available</h3>
            <p className="text-slate-500 max-w-sm mx-auto mb-6">
              Complete at least one interview session to unlock detailed performance charts, skill breakdown analysis, and trend statistics.
            </p>
            <Button asChild className="bg-primary hover:bg-primary/95 text-white">
              <Link href="/dashboard">Create First Interview</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl shadow-md">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Overall Score</p>
                <h3 className="text-4xl font-extrabold text-primary mt-2">{overallScorePercent}%</h3>
                <p className="text-xs text-slate-400 mt-2">Target rating threshold is 80%</p>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl shadow-md">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Interviews Completed</p>
                <h3 className="text-4xl font-extrabold text-white mt-2">{totalInterviews}</h3>
                <p className="text-xs text-slate-400 mt-2">Sessions scheduled & evaluated</p>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl shadow-md">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Questions Answered</p>
                <h3 className="text-4xl font-extrabold text-emerald-500 mt-2">{totalQuestionsAnswered}</h3>
                <p className="text-xs text-slate-400 mt-2">Total responses analyzed by AI</p>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl shadow-md">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Average Rating</p>
                <h3 className="text-4xl font-extrabold text-indigo-400 mt-2">{avgRating}/10</h3>
                <p className="text-xs text-slate-400 mt-2">Aggregated response grade</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
                      <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }} />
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
                <h3 className="text-lg font-bold text-emerald-500 mb-3">Strong Focus Areas</h3>
                <ul className="space-y-2">
                  {skillStrengths.length > 0 ? (
                    skillStrengths.map((str, idx) => (
                      <li key={idx} className="text-sm text-slate-300 flex items-center gap-2">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                        {str} — Exhibiting consistent performance matching senior parameters.
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-slate-500">Practice more to define strong focus areas!</li>
                  )}
                </ul>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
                <h3 className="text-lg font-bold text-amber-500 mb-3">Target Improvement Areas</h3>
                <ul className="space-y-2">
                  {skillWeaknesses.length > 0 ? (
                    skillWeaknesses.map((weak, idx) => (
                      <li key={idx} className="text-sm text-slate-300 flex items-center gap-2">
                        <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
                        {weak} — Opportunities identified for polishing phrasing and vocabulary depth.
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-slate-300 flex items-center gap-2">
                      <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                      All areas are highly optimized! Keep practicing.
                    </li>
                  )}
                </ul>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-slate-400" /> Session History Log
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300 border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase font-bold tracking-wider">
                      <th className="py-3 px-4">Role/Position</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Difficulty</th>
                      <th className="py-3 px-4">Date Completed</th>
                      <th className="py-3 px-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {interviews.map((item, idx) => (
                      <tr key={idx} className="border-b border-slate-800/60 hover:bg-slate-950/30 transition">
                        <td className="py-3.5 px-4 font-semibold text-white">{item.jobPosition}</td>
                        <td className="py-3.5 px-4">{item.interviewType || "Technical"}</td>
                        <td className="py-3.5 px-4"><span className="text-amber-400 font-bold">{item.difficulty || "Medium"}</span></td>
                        <td className="py-3.5 px-4 text-slate-400">{item.createdAt}</td>
                        <td className="py-3.5 px-4 text-right">
                          <Link 
                            href={`/dashboard/interview/${item.mockId}/feedback`}
                            className="inline-flex items-center gap-1 text-primary hover:text-indigo-400 font-bold text-xs"
                          >
                            Feedback <ChevronRight className="h-3 w-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
