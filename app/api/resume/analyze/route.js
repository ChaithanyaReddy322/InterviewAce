import { NextResponse } from 'next/server';
import { analyzeResume } from "@/lib/ai";
import PDFParser from "pdf2json";
import { db } from "@/utils/db";
import { UserResume, UserStats } from "@/utils/schema";
import moment from "moment";
import { eq } from 'drizzle-orm';
import crypto from "crypto";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const email = formData.get('email');

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (!email) {
      return NextResponse.json({ error: 'User email is required' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Parse PDF to extract text
    let resumeText = "";
    try {
      const pdfParser = new PDFParser();

      resumeText = await new Promise((resolve, reject) => {
        pdfParser.on("pdfParser_dataError", err =>
          reject(err.parserError)
        );

        pdfParser.on("pdfParser_dataReady", pdfData => {
          let text = "";

          pdfData.Pages.forEach(page => {
            page.Texts.forEach(item => {
              item.R.forEach(r => {
                text += decodeURIComponent(r.T) + " ";
              });
            });

            text += "\n";
          });

          resolve(text);
        });

        pdfParser.parseBuffer(buffer);
      });
    } catch (e) {
      console.error("PDF Parsing error:", e);
      return NextResponse.json({ error: 'Failed to extract text from PDF resume. Make sure it is a valid PDF.' }, { status: 400 });
    }

    if (!resumeText || resumeText.trim().length === 0) {
      return NextResponse.json({ error: 'Extracted text is empty. Please upload a text-based PDF.' }, { status: 400 });
    }

    const jobRole = formData.get('jobRole') || "";

    // Generate SHA-256 hash of resumeText and jobRole
    const resumeHash = crypto
      .createHash("sha256")
      .update(resumeText.trim() + "_" + jobRole.trim())
      .digest("hex");

    // Check if we already have this analysis cached
    const cachedResume = await db
      .select()
      .from(UserResume)
      .where(eq(UserResume.resumeHash, resumeHash))
      .limit(1);

    if (cachedResume.length > 0) {
      const cached = cachedResume[0];
      
      let missingSkills = [];
      let improvementSuggestions = [];
      let interviewQuestions = [];
      let strengths = [];
      let weaknesses = [];
      let learningRoadmap = [];
      let recommendedCertifications = [];
      let skills = [];
      let technologies = [];
      let experience = [];
      let projects = [];
      let education = [];

      try { missingSkills = JSON.parse(cached.missingSkills || "[]"); } catch(e){}
      try { improvementSuggestions = JSON.parse(cached.improvementSuggestions || "[]"); } catch(e){}
      try { interviewQuestions = JSON.parse(cached.interviewQuestions || "[]"); } catch(e){}
      try { strengths = JSON.parse(cached.strengths || "[]"); } catch(e){}
      try { weaknesses = JSON.parse(cached.weaknesses || "[]"); } catch(e){}
      try { learningRoadmap = JSON.parse(cached.learningRoadmap || "[]"); } catch(e){}
      try { recommendedCertifications = JSON.parse(cached.recommendedCertifications || "[]"); } catch(e){}
      
      try { skills = JSON.parse(cached.extractedSkills || "[]"); } catch(e){}
      try { technologies = JSON.parse(cached.extractedTech || "[]"); } catch(e){}
      try { experience = JSON.parse(cached.extractedExperience || "[]"); } catch(e){}
      try { projects = JSON.parse(cached.extractedProjects || "[]"); } catch(e){}
      try { education = JSON.parse(cached.extractedEducation || "[]"); } catch(e){}

      // Try to reconstruct analysis details (fallback breakdown and keywords if empty)
      const mockResult = {
        atsScore: cached.atsScore,
        resumeScore: cached.resumeScore,
        resumeSummary: cached.resumeSummary || "",
        strengths,
        weaknesses,
        missingSkills,
        improvementSuggestions,
        careerAdvice: cached.careerAdvice || "",
        learningRoadmap,
        recommendedCertifications,
        interviewQuestions,
        skills,
        technologies,
        experience,
        projects,
        education,
        breakdown: {
          Contact: 8,
          Structure: 12,
          Skills: 16,
          Projects: 16,
          Experience: 12,
          Formatting: 8,
          Keywords: 8
        },
        missingKeywords: []
      };

      console.log("[Resume Analyzer] Cache hit. Returning cached analysis for hash:", resumeHash);
      return NextResponse.json({
        success: true,
        isCached: true,
        analysis: mockResult,
        resumeId: cached.id
      });
    }

    // Call centralized AI service to analyze the resume
    const analysis = await analyzeResume(resumeText, jobRole);

    // Save user resume analysis in db
    const insertedResume = await db.insert(UserResume).values({
      userEmail: email,
      resumeName: file.name,
      parsedText: resumeText,
      atsScore: analysis.atsScore,
      resumeScore: analysis.resumeScore,
      missingSkills: JSON.stringify(analysis.missingSkills || []),
      improvementSuggestions: JSON.stringify(analysis.improvementSuggestions || []),
      interviewQuestions: JSON.stringify(analysis.interviewQuestions || []),
      createdAt: moment().format("DD-MM-yyyy"),
      resumeHash: resumeHash,
      resumeSummary: analysis.resumeSummary || "",
      strengths: JSON.stringify(analysis.strengths || []),
      weaknesses: JSON.stringify(analysis.weaknesses || []),
      careerAdvice: analysis.careerAdvice || "",
      learningRoadmap: JSON.stringify(analysis.learningRoadmap || []),
      recommendedCertifications: JSON.stringify(analysis.recommendedCertifications || []),
      
      // Save parsed details (Phase 2)
      extractedSkills: JSON.stringify(analysis.skills || []),
      extractedTech: JSON.stringify(analysis.technologies || []),
      extractedExperience: JSON.stringify(analysis.experience || []),
      extractedProjects: JSON.stringify(analysis.projects || []),
      extractedEducation: JSON.stringify(analysis.education || [])
    }).returning();

    // Gamification: Give user +20 XP for uploading and analyzing a resume.
    const statsResult = await db.select().from(UserStats).where(eq(UserStats.userEmail, email));
    
    let xpAdded = 20;
    let newXp = xpAdded;
    let currentStreak = 1;
    let newLevel = 1;
    const todayStr = moment().format("DD-MM-yyyy");

    if (statsResult.length > 0) {
      const userStat = statsResult[0];
      const lastActive = userStat.lastActiveDate;
      
      // Calculate streak
      if (lastActive) {
        const lastActiveDate = moment(lastActive, "DD-MM-yyyy");
        const diffDays = moment().diff(lastActiveDate, 'days');
        if (diffDays === 1) {
          currentStreak = (userStat.streak || 0) + 1;
        } else if (diffDays > 1) {
          currentStreak = 1; // Streak broken, restart
        } else {
          currentStreak = userStat.streak || 1; // Same day, maintain
        }
      }

      newXp = (userStat.xp || 0) + xpAdded;
      newLevel = Math.floor(newXp / 100) + 1;

      // Add a resume analysis badge if they don't have it
      let badges = [];
      try {
        badges = JSON.parse(userStat.badges || '[]');
      } catch (e) {
        badges = [];
      }
      if (!badges.includes('resume_master') && analysis.atsScore >= 80) {
        badges.push('resume_master');
      }
      if (!badges.includes('first_analysis')) {
        badges.push('first_analysis');
      }

      await db.update(UserStats).set({
        xp: newXp,
        streak: currentStreak,
        level: newLevel,
        lastActiveDate: todayStr,
        badges: JSON.stringify(badges)
      }).where(eq(UserStats.userEmail, email));
    } else {
      const badges = ['first_analysis'];
      if (analysis.atsScore >= 80) {
        badges.push('resume_master');
      }

      await db.insert(UserStats).values({
        userEmail: email,
        xp: newXp,
        streak: 1,
        level: 1,
        lastActiveDate: todayStr,
        badges: JSON.stringify(badges),
        skills: JSON.stringify([]),
        education: JSON.stringify([]),
        achievements: JSON.stringify([])
      });
    }

    return NextResponse.json({
      success: true,
      analysis,
      resumeId: insertedResume[0]?.id
    });
  } catch (error) {
    console.error("Resume analyze error:", error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

