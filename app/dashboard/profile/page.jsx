"use client";
import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { db } from "@/utils/db";
import { UserStats, UserResume } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { 
  User, 
  Flame, 
  Award, 
  GraduationCap, 
  ListTodo, 
  FileText, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Star,
  Sparkles,
  Trophy
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import moment from "moment";

export default function UserProfile() {
  const { user } = useUser();
  const [profileStats, setProfileStats] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Profile forms state
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  
  const [education, setEducation] = useState([]);
  const [eduSchool, setEduSchool] = useState("");
  const [eduDegree, setEduDegree] = useState("");

  const [achievements, setAchievements] = useState([]);
  const [newAchievement, setNewAchievement] = useState("");

  useEffect(() => {
    if (user) {
      GetUserProfile();
    }
  }, [user]);

  const GetUserProfile = async () => {
    setLoading(true);
    try {
      const email = user?.primaryEmailAddress?.emailAddress;
      if (!email) return;

      const stats = await db.select().from(UserStats).where(eq(UserStats.userEmail, email));
      if (stats.length > 0) {
        const pStats = stats[0];
        setProfileStats(pStats);
        setSkills(JSON.parse(pStats.skills || "[]"));
        setEducation(JSON.parse(pStats.education || "[]"));
        setAchievements(JSON.parse(pStats.achievements || "[]"));
      } else {
        const newStats = {
          userEmail: email,
          xp: 10, // Start bonus
          streak: 1,
          level: 1,
          lastActiveDate: moment().format("DD-MM-yyyy"),
          badges: JSON.stringify(["first_login"]),
          skills: JSON.stringify([]),
          education: JSON.stringify([]),
          achievements: JSON.stringify([])
        };
        await db.insert(UserStats).values(newStats);
        setProfileStats(newStats);
      }

      const resumesList = await db
        .select()
        .from(UserResume)
        .where(eq(UserResume.userEmail, email));
      setResumes(resumesList);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const updateProfileFields = async (updatedSkills, updatedEdu, updatedAch) => {
    try {
      const email = user?.primaryEmailAddress?.emailAddress;
      if (!email) return;

      await db.update(UserStats).set({
        skills: JSON.stringify(updatedSkills),
        education: JSON.stringify(updatedEdu),
        achievements: JSON.stringify(updatedAch)
      }).where(eq(UserStats.userEmail, email));

      toast.success("Profile updated successfully!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to save profile changes.");
    }
  };

  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    if (skills.includes(newSkill.trim())) {
      toast.error("Skill already exists.");
      return;
    }
    const updated = [...skills, newSkill.trim()];
    setSkills(updated);
    setNewSkill("");
    updateProfileFields(updated, education, achievements);
  };

  const handleRemoveSkill = (skillToRemove) => {
    const updated = skills.filter(s => s !== skillToRemove);
    setSkills(updated);
    updateProfileFields(updated, education, achievements);
  };

  const handleAddEducation = () => {
    if (!eduSchool.trim() || !eduDegree.trim()) return;
    const newEdu = { school: eduSchool.trim(), degree: eduDegree.trim() };
    const updated = [...education, newEdu];
    setEducation(updated);
    setEduSchool("");
    setEduDegree("");
    updateProfileFields(skills, updated, achievements);
  };

  const handleRemoveEducation = (index) => {
    const updated = education.filter((_, idx) => idx !== index);
    setEducation(updated);
    updateProfileFields(skills, updated, achievements);
  };

  const handleAddAchievement = () => {
    if (!newAchievement.trim()) return;
    const updated = [...achievements, newAchievement.trim()];
    setAchievements(updated);
    setNewAchievement("");
    updateProfileFields(skills, education, updated);
  };

  const handleRemoveAchievement = (index) => {
    const updated = achievements.filter((_, idx) => idx !== index);
    setAchievements(updated);
    updateProfileFields(skills, education, updated);
  };

  const handleDeleteResume = async (resumeId) => {
    try {
      await db.delete(UserResume).where(eq(UserResume.id, resumeId));
      setResumes(prev => prev.filter(r => r.id !== resumeId));
      toast.success("Resume record deleted.");
    } catch (e) {
      console.error(e);
      toast.error("Failed to delete resume record.");
    }
  };

  if (loading || !profileStats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="text-slate-400 mt-4">Loading profile details...</p>
      </div>
    );
  }

  // Calculate XP Level thresholds (100 XP per level)
  const currentXp = profileStats.xp || 0;
  const level = profileStats.level || 1;
  const xpInCurrentLevel = currentXp % 100;
  const xpNeededForNextLevel = 100 - xpInCurrentLevel;
  const xpProgressPercent = xpInCurrentLevel;

  // Render Badges status
  let userBadgesList = [];
  try {
    userBadgesList = JSON.parse(profileStats.badges || "[]");
  } catch (e) {
    userBadgesList = [];
  }

  const allBadges = [
    { id: "first_login", name: "Novice", desc: "First login to platform", icon: Trophy, color: "text-blue-400" },
    { id: "first_analysis", name: "Analyst", desc: "Completed a resume analysis", icon: Sparkles, color: "text-amber-400" },
    { id: "resume_master", name: "Optimized", desc: "ATS Score >= 80% achieved", icon: FileText, color: "text-emerald-400" },
    { id: "first_interview", name: "Initiator", desc: "Completed first mock session", icon: Star, color: "text-purple-400" },
    { id: "perfect_score", name: "Perfect 10", desc: "Grade 10/10 in a question", icon: Award, color: "text-rose-400" }
  ];

  return (
    <div className="py-10 text-slate-100 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* User Card Header */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 backdrop-blur-xl shadow-xl flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
          <div className="flex items-center gap-5">
            <div className="h-20 w-20 bg-slate-950 rounded-full border-2 border-primary overflow-hidden flex items-center justify-center">
              <User className="h-10 w-10 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{user?.fullName || "User Profile"}</h2>
              <p className="text-sm text-slate-400 mt-1">{user?.primaryEmailAddress?.emailAddress}</p>
              <div className="flex items-center gap-2 mt-3">
                <span className="text-xs bg-primary/20 text-primary border border-primary/30 px-3 py-1 rounded-full font-bold">
                  Level {level}
                </span>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1">
                  <Flame className="h-4 w-4 text-orange-500 animate-pulse" /> {profileStats.streak} Day Streak
                </span>
              </div>
            </div>
          </div>

          <div className="w-full md:w-64 bg-slate-950/60 border border-slate-800 p-4 rounded-xl flex-shrink-0">
            <div className="flex justify-between text-xs font-semibold text-slate-400 mb-1.5">
              <span>Level Progress</span>
              <span>{currentXp} XP total</span>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden mb-2">
              <div 
                className="bg-primary h-full transition-all duration-300"
                style={{ width: `${xpProgressPercent}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-slate-500 font-semibold">{xpNeededForNextLevel} XP needed for Level {level + 1}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Columns: Stats & Badges */}
          <div className="lg:col-span-1 space-y-8">
            {/* Gamification Badges */}
            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" /> Evolved Achievements
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {allBadges.map((badge) => {
                  const unlocked = userBadgesList.includes(badge.id) || (badge.id === "first_login");
                  const BadgeIcon = badge.icon;
                  return (
                    <div 
                      key={badge.id}
                      className={`p-3.5 border rounded-xl flex items-center gap-4 transition-all duration-300 ${
                        unlocked 
                          ? "bg-slate-950 border-slate-800 opacity-100" 
                          : "bg-slate-950/40 border-slate-900/80 opacity-40 grayscale"
                      }`}
                    >
                      <div className={`p-2 bg-slate-900 rounded-lg ${unlocked ? badge.color : 'text-slate-600'}`}>
                        <BadgeIcon className="h-6 w-6" />
                      </div>
                      <div>
                        <p className={`font-bold text-sm ${unlocked ? 'text-white' : 'text-slate-500'}`}>{badge.name}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{badge.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Columns: Skills, Education, Achievements, Resumes */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Skills Card */}
            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <ListTodo className="h-5 w-5 text-primary" /> Key Professional Skills
              </h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {skills.map((skill, index) => (
                  <span 
                    key={index} 
                    className="bg-slate-950 border border-slate-800 px-3.5 py-1.5 rounded-full text-xs text-slate-300 font-semibold hover:border-red-500 hover:text-red-400 cursor-pointer flex items-center gap-1 group transition"
                    onClick={() => handleRemoveSkill(skill)}
                  >
                    {skill} <Trash2 className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity ml-1 flex-shrink-0" />
                  </span>
                ))}
                {skills.length === 0 && <p className="text-sm text-slate-500">No skills registered. Add them below.</p>}
              </div>

              <div className="flex gap-2">
                <Input 
                  value={newSkill} 
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Ex. React, Docker, Python" 
                  className="bg-slate-950 border-slate-800 text-slate-100 h-9"
                />
                <Button onClick={handleAddSkill} className="bg-primary text-white h-9 px-3 flex items-center gap-1">
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>
            </div>

            {/* Education Card */}
            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-indigo-400" /> Education & Degrees
              </h3>
              <div className="space-y-3 mb-4">
                {education.map((edu, index) => (
                  <div key={index} className="flex justify-between items-center bg-slate-950 border border-slate-800 p-3 rounded-xl">
                    <div>
                      <p className="font-bold text-sm text-white">{edu.school}</p>
                      <p className="text-xs text-slate-500">{edu.degree}</p>
                    </div>
                    <Button variant="ghost" onClick={() => handleRemoveEducation(index)} className="text-red-500 hover:bg-red-500/10 p-2 h-8 w-8 flex items-center justify-center rounded-lg">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                {education.length === 0 && <p className="text-sm text-slate-500">No education entries registered. Add them below.</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
                <Input 
                  value={eduSchool} 
                  onChange={(e) => setEduSchool(e.target.value)}
                  placeholder="Ex. Stanford University" 
                  className="bg-slate-950 border-slate-800 text-slate-100 h-9"
                />
                <Input 
                  value={eduDegree} 
                  onChange={(e) => setEduDegree(e.target.value)}
                  placeholder="Ex. B.S. Computer Science" 
                  className="bg-slate-950 border-slate-800 text-slate-100 h-9"
                />
              </div>
              <Button onClick={handleAddEducation} className="bg-primary text-white h-9 px-3 flex items-center gap-1">
                <Plus className="h-4 w-4" /> Add Degree
              </Button>
            </div>

            {/* Resume Uploads Card */}
            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-slate-400" /> Parsed Resume Log
              </h3>
              <div className="overflow-x-auto">
                {resumes.length === 0 ? (
                  <p className="text-sm text-slate-500">No resumes analyzed yet. Head over to the Resume Analyzer.</p>
                ) : (
                  <table className="w-full text-left text-sm text-slate-300 border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-550 text-xs font-bold uppercase">
                        <th className="py-2.5 px-3">File Name</th>
                        <th className="py-2.5 px-3">ATS Score</th>
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3 text-right">Delete</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resumes.map((res) => (
                        <tr key={res.id} className="border-b border-slate-800/40 hover:bg-slate-950/20 transition">
                          <td className="py-2.5 px-3 font-semibold text-white">{res.resumeName}</td>
                          <td className="py-2.5 px-3"><span className="text-emerald-500 font-bold">{res.atsScore}%</span></td>
                          <td className="py-2.5 px-3 text-slate-400">{res.createdAt}</td>
                          <td className="py-2.5 px-3 text-right">
                            <Button variant="ghost" onClick={() => handleDeleteResume(res.id)} className="text-red-500 hover:bg-red-500/10 p-2 h-8 w-8 flex items-center justify-center">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
