import { Button } from "@/components/ui/button";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { Lightbulb } from "lucide-react";
import Link from "next/link";
import React from "react";
import WebcamSection from "./_components/WebcamSection";

async function Interview({ params }) {
  const result = await db
    .select()
    .from(MockInterview)
    .where(eq(MockInterview.mockId, params.interviewId));
  
  const interviewData = result[0];

  return (
    <div className="my-10 text-slate-100 min-h-screen">
      <h2 className="font-extrabold text-3xl mb-6 bg-gradient-to-r from-primary via-indigo-400 to-indigo-600 bg-clip-text text-transparent">
        Let's Get Started
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="flex flex-col my-5 gap-5">
          <div className="flex flex-col p-6 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md gap-4">
            <h2>
              <strong>Job Role / Position:</strong>{" "}
              <span className="text-slate-350">{interviewData?.jobPosition}</span>
            </h2>
            <h2>
              <strong>Job Description / Tech Stack:</strong>{" "}
              <span className="text-slate-350">{interviewData?.jobDesc}</span>
            </h2>
            <h2>
              <strong>Years of Experience:</strong>{" "}
              <span className="text-slate-350">{interviewData?.jobExperience}</span>
            </h2>
          </div>
          <div className="p-6 border rounded-2xl border-yellow-500/30 bg-yellow-500/5 backdrop-blur-md">
            <h2 className="flex gap-2 items-center text-yellow-500 font-bold mb-3">
              <Lightbulb /> <span>Information</span>
            </h2>
            <h2 className="text-sm text-slate-400 leading-relaxed">
              {process.env.NEXT_PUBLIC_INFORMATION}
            </h2>
          </div>
        </div>
        
        {/* Webcam toggle component */}
        <WebcamSection />
      </div>

      <div className="flex justify-end items-end mt-8">
        <Button asChild className="bg-primary hover:bg-primary/95 text-white py-6 px-8 rounded-xl font-bold">
          <Link href={`/dashboard/interview/${params.interviewId}/start`}>
            Start Interview
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default Interview;

