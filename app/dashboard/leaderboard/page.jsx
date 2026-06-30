"use client";
import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { db } from "@/utils/db";
import { UserStats } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { Trophy, Award, Flame, Search, Medal, ShieldAlert } from "lucide-react";

export default function Leaderboard() {
  const { user } = useUser();
  const [userStats, setUserStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      FetchUserStats();
    }
  }, [user]);

  const FetchUserStats = async () => {
    setLoading(true);
    try {
      const email = user?.primaryEmailAddress?.emailAddress;
      if (!email) return;

      const result = await db.select().from(UserStats).where(eq(UserStats.userEmail, email));
      if (result.length > 0) {
        setUserStats(result[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Mock global candidates
  const mockCandidates = [
    { name: "Sarah Jenkins", email: "sarah@google.com", level: 8, xp: 740, streak: 12, isCurrentUser: false },
    { name: "David Chen", email: "david@chen.io", level: 6, xp: 590, streak: 8, isCurrentUser: false },
    { name: "Amara Patel", email: "amara@dev.to", level: 5, xp: 480, streak: 5, isCurrentUser: false },
    { name: "Marcus Vance", email: "marcus@vance.net", level: 4, xp: 380, streak: 3, isCurrentUser: false }
  ];

  // Blend current user
  const currentUserObj = {
    name: user?.fullName || "You (Candidate)",
    email: user?.primaryEmailAddress?.emailAddress || "you@interviewace.com",
    level: userStats?.level || 1,
    xp: userStats?.xp || 0,
    streak: userStats?.streak || 0,
    isCurrentUser: true
  };

  const leaderboardList = [...mockCandidates, currentUserObj]
    .sort((a, b) => b.xp - a.xp)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="text-slate-400 mt-4">Loading competitive leaderboard...</p>
      </div>
    );
  }

  return (
    <div className="py-10 text-slate-100 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Title */}
        <div className="text-center space-y-2">
          <Trophy className="h-12 w-12 text-yellow-500 mx-auto animate-bounce" />
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-primary via-indigo-400 to-indigo-600 bg-clip-text text-transparent">
            InterviewAce Global Leaderboard
          </h1>
          <p className="text-slate-400 max-w-md mx-auto text-sm">
            Compete with mock interview candidates worldwide. Boost your score by completing rounds and uploading resumes.
          </p>
        </div>

        {/* Global Rankings List */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl backdrop-blur-xl">
          <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex justify-between items-center text-xs text-slate-400 uppercase font-bold tracking-wider">
            <span>Candidate Rankings</span>
            <span>League Table</span>
          </div>

          <div className="divide-y divide-slate-800/60">
            {leaderboardList.map((cand) => {
              const isGold = cand.rank === 1;
              const isSilver = cand.rank === 2;
              const isBronze = cand.rank === 3;

              return (
                <div 
                  key={cand.email}
                  className={`flex items-center justify-between p-4 px-6 hover:bg-slate-950/20 transition-colors duration-200 ${
                    cand.isCurrentUser ? "bg-primary/5 border-l-4 border-l-primary" : ""
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Rank medal/badge */}
                    <div className="h-9 w-9 flex-shrink-0 flex items-center justify-center font-bold text-sm">
                      {isGold ? (
                        <Medal className="h-7 w-7 text-yellow-500" />
                      ) : isSilver ? (
                        <Medal className="h-7 w-7 text-slate-300" />
                      ) : isBronze ? (
                        <Medal className="h-7 w-7 text-amber-600" />
                      ) : (
                        <span className="text-slate-500">#{cand.rank}</span>
                      )}
                    </div>

                    <div>
                      <p className={`font-bold text-sm flex items-center gap-2 ${
                        cand.isCurrentUser ? "text-primary" : "text-white"
                      }`}>
                        {cand.name} 
                        {cand.isCurrentUser && (
                          <span className="text-[10px] bg-primary/20 text-primary border border-primary/30 rounded-full px-2 py-0.5 font-bold uppercase tracking-wider">You</span>
                        )}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium">{cand.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <span className="text-xs font-semibold bg-slate-950 border border-slate-800 text-slate-300 px-2.5 py-1 rounded-full">
                        Level {cand.level}
                      </span>
                    </div>

                    <div className="text-center min-w-[70px]">
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Streak</p>
                      <p className="text-sm font-semibold text-orange-500 flex items-center gap-0.5 justify-center">
                        <Flame className="h-4.5 w-4.5 animate-pulse" /> {cand.streak}d
                      </p>
                    </div>

                    <div className="text-right min-w-[80px]">
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total XP</p>
                      <p className="text-sm font-extrabold text-white">{cand.xp} XP</p>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
