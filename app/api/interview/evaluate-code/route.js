import { NextResponse } from 'next/server';
import { evaluateCodingAnswer } from '@/lib/ai';

export async function POST(req) {
  try {
    const { question, language, code } = await req.json();

    if (!question || !language || !code) {
      return NextResponse.json({ success: false, error: "Missing required fields: question, language, code" }, { status: 400 });
    }

    const evaluation = await evaluateCodingAnswer({
      question,
      language,
      code
    });

    return NextResponse.json({ success: true, ...evaluation });
  } catch (error) {
    console.error("Error in /api/interview/evaluate-code:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to evaluate code" }, { status: 500 });
  }
}
