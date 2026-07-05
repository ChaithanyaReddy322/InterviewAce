import React from "react";
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/utils/db";
import { UserStats } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { Trophy, Flame, Medal } from "lucide-react";

export default async function Leaderboard() {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  
  const nameFromEmail = (emailStr) => {
    if (!emailStr) return "Anonymous Candidate";
    const prefix = emailStr.split('@')[0];
    return prefix
      .split(/[._\-+]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  let allUsers = [];
  let userStats = null;
  
  try {
    allUsers = await db.select().from(UserStats);
    if (email) {
      userStats = allUsers.find(u => u.userEmail === email) || null;
    }
  } catch (e) {
    console.error("Error fetching user stats for leaderboard:", e);
  }

  // Map database users to candidate objects
  const allCandidates = allUsers.map((cand) => {
    const isSelf = cand.userEmail === email;
    return {
      name: isSelf ? (user?.fullName || "You (Candidate)") : nameFromEmail(cand.userEmail),
      email: cand.userEmail,
      level: cand.level || 1,
      xp: cand.xp || 0,
      streak: cand.streak || 0,
      isCurrentUser: isSelf
    };
  });

  // Ensure current user is present
  const hasCurrentUser = allCandidates.some(c => c.isCurrentUser);
  if (!hasCurrentUser && email) {
    allCandidates.push({
      name: user?.fullName || "You (Candidate)",
      email: email,
      level: 1,
      xp: 0,
      streak: 0,
      isCurrentUser: true
    });
  }

  const leaderboardList = allCandidates
    .sort((a, b) => b.xp - a.xp)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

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

