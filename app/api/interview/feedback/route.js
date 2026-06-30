import { NextResponse } from 'next/server';
import { evaluateSpeechAnswer } from '@/lib/ai';

export async function POST(req) {
  try {
    const { question, correctAnswer, userAnswer } = await req.json();

    if (!question || !userAnswer) {
      return NextResponse.json({ success: false, error: "Missing required fields: question, userAnswer" }, { status: 400 });
    }

    const evaluation = await evaluateSpeechAnswer({
      question,
      correctAnswer,
      userAnswer
    });

    return NextResponse.json({ success: true, ...evaluation });
  } catch (error) {
    console.error("Error in /api/interview/feedback:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to evaluate answer" }, { status: 500 });
  }
}
