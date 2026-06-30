import { NextResponse } from 'next/server';
import { chatAssistant } from "@/lib/ai";

export async function POST(req) {
  try {
    const { currentQuestion, userMessage, action, interviewType } = await req.json();

    const reply = await chatAssistant({
      currentQuestion,
      userMessage,
      action,
      interviewType
    });

    return NextResponse.json({
      success: true,
      reply
    });
  } catch (error) {
    console.error("AI Assistant Error:", error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

