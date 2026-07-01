import { NextResponse } from 'next/server';
import { generateInterviewQuestions } from '@/lib/ai';
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq, and } from "drizzle-orm";

export async function POST(req) {
  try {
    const {
      jobPosition,
      jobDesc,
      jobExperience,
      company,
      difficulty,
      interviewType,
      resumeText,
      numQuestions
    } = await req.json();

    if (!jobPosition || !jobDesc || !jobExperience) {
      return NextResponse.json({ success: false, error: "Missing required fields: jobPosition, jobDesc, jobExperience" }, { status: 400 });
    }

    const targetNumQuestions = Number(numQuestions) || 5;
    const targetCompany = company || "General";
    const targetDifficulty = difficulty || "Medium";
    const targetInterviewType = interviewType || "Technical";

    // Caching check: Find an existing mock session with the exact same configuration
    const existingMocks = await db
      .select()
      .from(MockInterview)
      .where(
        and(
          eq(MockInterview.jobPosition, jobPosition),
          eq(MockInterview.jobDesc, jobDesc),
          eq(MockInterview.jobExperience, jobExperience),
          eq(MockInterview.company, targetCompany),
          eq(MockInterview.difficulty, targetDifficulty),
          eq(MockInterview.interviewType, targetInterviewType),
          eq(MockInterview.numQuestions, targetNumQuestions)
        )
      )
      .limit(1);

    if (existingMocks.length > 0) {
      try {
        const cachedQuestions = JSON.parse(existingMocks[0].jsonMockResp);
        if (cachedQuestions && cachedQuestions.length > 0) {
          console.log("[Interview Generator] Cache hit. Reusing cached questions for position:", jobPosition);
          return NextResponse.json({ success: true, questions: cachedQuestions });
        }
      } catch (parseErr) {
        console.warn("[Interview Generator] Error parsing cached JSON response, proceeding to generate new questions:", parseErr);
      }
    }

    const questions = await generateInterviewQuestions({
      jobPosition,
      jobDesc,
      jobExperience,
      company: targetCompany,
      difficulty: targetDifficulty,
      interviewType: targetInterviewType,
      resumeText,
      numQuestions: targetNumQuestions
    });

    return NextResponse.json({ success: true, questions });
  } catch (error) {
    console.error("Error in /api/interview/generate:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to generate questions" }, { status: 500 });
  }
}

