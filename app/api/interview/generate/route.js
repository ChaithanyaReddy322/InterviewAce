import { NextResponse } from 'next/server';
import { generateInterviewQuestions } from '@/lib/ai';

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

    const questions = await generateInterviewQuestions({
      jobPosition,
      jobDesc,
      jobExperience,
      company,
      difficulty,
      interviewType,
      resumeText,
      numQuestions: Number(numQuestions) || 5
    });

    return NextResponse.json({ success: true, questions });
  } catch (error) {
    console.error("Error in /api/interview/generate:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to generate questions" }, { status: 500 });
  }
}
