import React from "react";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq } from "drizzle-orm";
import StartInterviewClient from "./_components/StartInterviewClient";

async function StartInterview({ params }) {
  const result = await db
    .select()
    .from(MockInterview)
    .where(eq(MockInterview.mockId, params.interviewId));

  if (!result || result.length === 0) {
    return (
      <div className="py-8 text-center text-slate-400">
        <p>Interview session not found.</p>
      </div>
    );
  }

  const interviewData = result[0];
  let mockInterviewQuestion = [];
  try {
    mockInterviewQuestion = JSON.parse(interviewData.jsonMockResp);
  } catch (err) {
    console.error("Error parsing mock questions JSON on start page:", err);
  }

  return (
    <StartInterviewClient 
      interviewData={interviewData} 
      mockInterviewQuestion={mockInterviewQuestion} 
    />
  );
}

export default StartInterview;
