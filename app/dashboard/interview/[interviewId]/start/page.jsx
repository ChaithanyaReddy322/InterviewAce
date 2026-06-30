"use client";
import React, { useEffect, useState } from "react";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq } from "drizzle-orm";
import QuestionsSections from "./_compnents/QuestionsSections";
import RecordAnswerSection from "./_compnents/RecordAnswerSection";
import CodingRound from "./_compnents/CodingRound";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Play, Pause, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import AIAssistant from "@/components/AIAssistant";

function StartInterview({ params }) {
  const [interviewData, setInterviewData] = useState(null);
  const [mockInterviewQuestion, setMockInterviewQuestion] = useState(null);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);

  // Timer and Pause states
  const [timeLeft, setTimeLeft] = useState(0); // seconds
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    GetInterviewDetail();
  }, []);

  const GetInterviewDetail = async () => {
    const result = await db
      .select()
      .from(MockInterview)
      .where(eq(MockInterview.mockId, params.interviewId));

    if (result.length > 0) {
      const data = result[0];
      setInterviewData(data);
      
      const jsonMockResp = JSON.parse(data.jsonMockResp);
      setMockInterviewQuestion(jsonMockResp);

      // Initialize timer (default to 15 mins if not set)
      const durationMins = data.duration || 15;
      setTimeLeft(durationMins * 60);
    }
  };

  // Timer countdown hook
  useEffect(() => {
    if (timeLeft <= 0 || isPaused) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          toast.warning("Time's up for the interview!");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isPaused]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progressPercentage = mockInterviewQuestion 
    ? Math.round(((activeQuestionIndex + 1) / mockInterviewQuestion.length) * 100)
    : 0;

  const handleSkipQuestion = () => {
    if (!mockInterviewQuestion) return;
    if (activeQuestionIndex < mockInterviewQuestion.length - 1) {
      setActiveQuestionIndex((prev) => prev + 1);
      toast.info("Question skipped.");
    } else {
      toast.info("This is the last question. You can complete the interview.");
    }
  };

  if (!interviewData || !mockInterviewQuestion) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="text-slate-400 mt-4">Loading interview details...</p>
      </div>
    );
  }

  return (
    <div className="py-6 text-slate-100 min-h-screen relative">
      {/* Top Banner: Progress and Timer */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-md shadow-lg">
        <div className="flex-1">
          <div className="flex justify-between text-sm font-semibold text-slate-300 mb-2">
            <span>Progress: Question {activeQuestionIndex + 1} of {mockInterviewQuestion.length}</span>
            <span>{progressPercentage}% Complete</span>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
            <div 
              className="bg-primary h-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Timer Controls */}
        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="bg-slate-950 border border-slate-800 px-4 py-2 rounded-xl text-center min-w-[100px]">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Time Remaining</p>
            <p className={`text-xl font-mono font-bold ${timeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-slate-200'}`}>
              {formatTime(timeLeft)}
            </p>
          </div>

          <Button
            onClick={() => setIsPaused(!isPaused)}
            className={`font-semibold py-2 px-4 rounded-xl flex items-center gap-1.5 ${
              isPaused 
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            {isPaused ? (
              <>
                <Play className="h-4 w-4" /> Resume
              </>
            ) : (
              <>
                <Pause className="h-4 w-4" /> Pause
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main Area (Paused Blur Overlay) */}
      <div className="relative">
        {isPaused && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md z-50 rounded-2xl flex flex-col items-center justify-center text-center p-8 border border-slate-800">
            <AlertTriangle className="h-16 w-16 text-amber-500 mb-4 animate-bounce" />
            <h2 className="text-2xl font-bold text-white mb-2">Interview Paused</h2>
            <p className="text-slate-400 max-w-sm mb-6">
              Your timer is paused. Review guidelines or take a breather, then click Resume to continue.
            </p>
            <Button
              onClick={() => setIsPaused(false)}
              className="bg-primary hover:bg-primary/95 text-white font-semibold py-2 px-6 rounded-xl flex items-center gap-2"
            >
              <Play className="h-5 w-5" /> Resume Interview
            </Button>
          </div>
        )}

        <div className={isPaused ? "filter blur-sm select-none pointer-events-none" : ""}>
          {interviewData.interviewType === "Coding" ? (
            <CodingRound 
              interviewData={interviewData}
              mockInterviewQuestion={mockInterviewQuestion}
              activeQuestionIndex={activeQuestionIndex}
              setActiveQuestionIndex={setActiveQuestionIndex}
              isPaused={isPaused}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-8">
              {/* Questions Panel */}
              <QuestionsSections
                activeQuestionIndex={activeQuestionIndex}
                mockInterViewQuestion={mockInterviewQuestion}
              />
              {/* Recording Panel */}
              <RecordAnswerSection
                activeQuestionIndex={activeQuestionIndex}
                mockInterViewQuestion={mockInterviewQuestion}
                interviewData={interviewData}
              />
            </div>
          )}
        </div>
      </div>

      {/* Navigation Footer */}
      {!isPaused && (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-8 bg-slate-900/40 p-4 border border-slate-800/40 rounded-xl">
          <div className="flex items-center gap-3">
            {activeQuestionIndex > 0 && (
              <Button
                variant="outline"
                onClick={() => setActiveQuestionIndex((prev) => prev - 1)}
                className="bg-slate-950 border-slate-800 text-slate-300 hover:text-white"
              >
                Previous Question
              </Button>
            )}
            
            {activeQuestionIndex < mockInterviewQuestion.length - 1 && (
              <Button
                variant="ghost"
                onClick={handleSkipQuestion}
                className="text-slate-400 hover:text-slate-200"
              >
                Skip Question
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {activeQuestionIndex < mockInterviewQuestion.length - 1 ? (
              <Button 
                onClick={() => setActiveQuestionIndex((prev) => prev + 1)}
                className="bg-primary hover:bg-primary/95 text-white"
              >
                Next Question
              </Button>
            ) : (
              <Button asChild className="bg-emerald-600 hover:bg-emerald-500 text-white">
                <Link href={'/dashboard/interview/' + interviewData.mockId + "/feedback"}>
                  End Interview
                </Link>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Floating AI Assistant Widget */}
      <AIAssistant 
        currentQuestion={mockInterviewQuestion[activeQuestionIndex]?.question}
        interviewType={interviewData.interviewType}
      />
    </div>
  );
}

export default StartInterview;
