import React from "react";
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/utils/db";
import { UserStats, UserResume } from "@/utils/schema";
import { eq, desc } from "drizzle-orm";
import moment from "moment";
import dynamic from "next/dynamic";

const ProfileClient = dynamic(() => import("./_components/ProfileClient"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
      <p>Loading profile details...</p>
    </div>
  )
});

export default async function UserProfile() {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  if (!email) {
    return (
      <div className="py-10 text-center text-slate-400">
        <p>Please log in to view profile details.</p>
      </div>
    );
  }

  // Load UserStats and UserResumes in parallel on the server
  let profileStats = null;
  const [statsResult, resumesList] = await Promise.all([
    db.select().from(UserStats).where(eq(UserStats.userEmail, email)),
    db.select().from(UserResume).where(eq(UserResume.userEmail, email)).orderBy(desc(UserResume.id))
  ]);

  if (statsResult.length > 0) {
    profileStats = statsResult[0];
  } else {
    // Auto-create initial profile stats on the server
    profileStats = {
      userEmail: email,
      xp: 10,
      streak: 1,
      level: 1,
      lastActiveDate: moment().format("DD-MM-yyyy"),
      badges: JSON.stringify(["first_login"]),
      skills: JSON.stringify([]),
      education: JSON.stringify([]),
      achievements: JSON.stringify([])
    };
    try {
      await db.insert(UserStats).values(profileStats);
    } catch (insertErr) {
      console.error("Error auto-creating profile stats:", insertErr);
    }
  }

  return (
    <div className="py-10 text-slate-100 min-h-screen">
      <ProfileClient 
        initialProfileStats={profileStats} 
        initialResumes={resumesList} 
      />
    </div>
  );
}

