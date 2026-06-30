"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Webcam from "react-webcam";
import { Button } from "@/components/ui/button";
import useSpeechToText from "react-hook-speech-to-text";
import { Mic, StopCircle, Video, MessageSquare } from "lucide-react";
import { toast } from "sonner";

import { db } from "@/utils/db";
import { UserAnswer } from "@/utils/schema";
import { useUser } from "@clerk/nextjs";
import moment from "moment";

function RecordAnswerSection({ activeQuestionIndex, mockInterViewQuestion, interviewData }) {
  const [userAnswer, setUserAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [cameraStatus, setCameraStatus] = useState("inactive");
  const { user } = useUser();
  
  const {
    error,
    interimResult,
    isRecording,
    results,
    startSpeechToText,
    stopSpeechToText,
    setResults
  } = useSpeechToText({
    continuous: true,
    useLegacyResults: false,
  });

  useEffect(() => {
    if (error) {
      toast.error("Speech Recognition Error: " + error.message);
    }
  }, [error]);

  useEffect(() => {
    results.map((result) => {
      setUserAnswer((prevAns) => prevAns + result?.transcript + " ");
    });
  }, [results]);

  const StartStopRecording = async () => {
    if (isRecording) {
      stopSpeechToText();
    } else {
      startSpeechToText();
      setUserAnswer(""); // Clear previous answer when restarting
    }
  };

  useEffect(() => {
    if (!isRecording && userAnswer.trim().length > 10) {
      UpdateUserAnswerInDb();
    }
  }, [userAnswer, isRecording]);

  const UpdateUserAnswerInDb = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/interview/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: mockInterViewQuestion[activeQuestionIndex]?.question,
          correctAnswer: mockInterViewQuestion[activeQuestionIndex]?.answer,
          userAnswer: userAnswer
        })
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to evaluate answer");
      }
      
      const resp = await db.insert(UserAnswer).values({
        mockIdRef: interviewData?.mockId,
        question: mockInterViewQuestion[activeQuestionIndex]?.question,
        correctAns: mockInterViewQuestion[activeQuestionIndex]?.answer,
        userAns: userAnswer,
        feedback: data.feedback,
        rating: String(data.rating),
        userEmail: user?.primaryEmailAddress?.emailAddress,
        createdAt: moment().format('DD-MM-yyyy')
      });
      
      if (resp) {
        toast.success('Answer saved successfully!');
        setUserAnswer('');
        setResults([]);
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to parse and save answer feedback.");
    } finally {
      setResults([]);
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center flex-col bg-slate-900/40 border border-slate-800/60 p-6 rounded-2xl shadow-md">
      {/* Device Status Header */}
      <div className="w-full flex gap-4 justify-between items-center bg-slate-950 p-3 rounded-xl border border-slate-800 mb-6 text-xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className={`w-2.5 h-2.5 rounded-full ${cameraStatus === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></span>
          <span>Webcam: {cameraStatus === 'active' ? 'Active' : 'Inactive'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`w-2.5 h-2.5 rounded-full ${isRecording ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></span>
          <span>Mic: {isRecording ? 'Active' : 'Inactive'}</span>
        </div>
      </div>

      {/* Webcam Frame */}
      <div className="relative flex flex-col justify-center items-center bg-slate-950 rounded-xl overflow-hidden border border-slate-800 w-full h-[320px]">
        {cameraStatus !== 'active' && (
          <Image
            src={"/webcam.png"}
            width={120}
            height={120}
            alt="Webcam placeholder"
            className="absolute z-0 opacity-60"
          />
        )}
        <Webcam
          mirrored={true}
          onUserMedia={() => setCameraStatus("active")}
          onUserMediaError={() => setCameraStatus("error")}
          className="w-full h-full object-cover z-10"
        />
      </div>

      {/* Control Button */}
      <Button disabled={loading} variant="outline" onClick={StartStopRecording} className="my-6 w-full max-w-xs font-semibold py-5">
        {isRecording ? (
          <span className="flex items-center justify-center text-red-500 gap-2">
            <StopCircle className="h-5 w-5 animate-pulse" /> Stop Recording & Save
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <Mic className="h-5 w-5 text-primary" /> Start Recording Answer
          </span>
        )}
      </Button>

      {/* Real-time Live Transcript Card */}
      {isRecording && (
        <div className="w-full bg-slate-950 p-4 rounded-xl border border-primary/20 backdrop-blur-md">
          <h3 className="text-xs font-bold text-primary mb-2 uppercase tracking-wide flex items-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5 animate-pulse" /> Live Speech Transcript
          </h3>
          <p className="text-sm text-slate-300 italic min-h-[50px]">
            {interimResult || userAnswer || "Listening..."}
          </p>
        </div>
      )}
    </div>
  );
}

export default RecordAnswerSection;
