"use client";
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { LoaderCircle, Sparkles } from "lucide-react";
import { db } from "@/utils/db";
import { MockInterview, UserResume } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { useUser } from "@clerk/nextjs";
import moment from "moment/moment";
import { useRouter } from "next/navigation";

function AddNewInterview({ initialResumes = [] }) {
  const [openDialog, setOpenDialog] = useState(false);
  const [jobPosition, setJobPosition] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [company, setCompany] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [interviewType, setInterviewType] = useState("Technical");
  const [numQuestions, setNumQuestions] = useState(5);
  const [duration, setDuration] = useState(15);
  const [loading, setLoading] = useState(false);
  const [resumes, setResumes] = useState(initialResumes);
  const [selectedResumeId, setSelectedResumeId] = useState("none");
  const { user } = useUser();
  const route = useRouter();

  const steps = [
    "Analyzing Details...",
    "Querying Gemini...",
    "Formatting Rounds...",
    "Formulating Q&A...",
    "Securing Sandbox...",
    "Saving Round..."
  ];
  const [progressStep, setProgressStep] = useState(steps[0]);

  useEffect(() => {
    let interval;
    if (loading) {
      let idx = 0;
      setProgressStep(steps[0]);
      interval = setInterval(() => {
        idx = (idx + 1) % steps.length;
        setProgressStep(steps[idx]);
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [loading]);


  useEffect(() => {
    if (user && !initialResumes.length) {
      GetResumes();
    } else if (initialResumes.length) {
      setResumes(initialResumes);
      if (selectedResumeId === "none" || !selectedResumeId) {
        setSelectedResumeId(initialResumes[initialResumes.length - 1].id.toString());
      }
    }
  }, [user, openDialog, initialResumes]);

  const GetResumes = async () => {
    try {
      const email = user?.primaryEmailAddress?.emailAddress;
      if (!email) return;
      const list = await db.select().from(UserResume).where(eq(UserResume.userEmail, email));
      setResumes(list);
      if (list.length > 0) {
        setSelectedResumeId(list[list.length - 1].id.toString());
      }
    } catch (e) {
      console.error("Error fetching resumes for mock setup:", e);
    }
  };

  const cleanJsonString = (raw) => {
    let cleaned = raw.trim();
    if (cleaned.startsWith("```json")) {
      cleaned = cleaned.substring(7);
    } else if (cleaned.startsWith("```")) {
      cleaned = cleaned.substring(3);
    }
    if (cleaned.endsWith("```")) {
      cleaned = cleaned.substring(0, cleaned.length - 3);
    }
    return cleaned.trim();
  };

  const onSubmit = async (e) => {
    setLoading(true);
    e.preventDefault();

    let resumeText = "";
    if (selectedResumeId !== "none") {
      const activeRes = resumes.find(r => r.id.toString() === selectedResumeId);
      if (activeRes) {
        resumeText = activeRes.parsedText || "";
      }
    }

    try {
      const response = await fetch('/api/interview/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobPosition,
          jobDesc,
          jobExperience,
          company,
          difficulty,
          interviewType,
          resumeText,
          numQuestions
        })
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to generate interview questions");
      }

      const MockJsonResp = JSON.stringify(data.questions);

      if (MockJsonResp) {
        const resp = await db.insert(MockInterview).values({
          mockId: uuidv4(),
          jsonMockResp: MockJsonResp,
          jobPosition: jobPosition,
          jobDesc: jobDesc,
          jobExperience: jobExperience,
          createdBy: user?.primaryEmailAddress?.emailAddress,
          createdAt: moment().format("DD-MM-yyyy"),
          company: company || "General",
          difficulty: difficulty,
          interviewType: interviewType,
          duration: duration,
          numQuestions: numQuestions
        }).returning({ mockId: MockInterview.mockId });

        if (resp) {
          route.push('/dashboard/interview/' + resp[0].mockId);
          setOpenDialog(false);
        }
      } else {
        console.error("Empty AI Response");
      }
    } catch (err) {
      console.error("Error during interview generation:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div
        className="p-10 border rounded-lg bg-secondary hover:scale-105 hover:shadow-md cursor-pointer transition-all delay-100 flex flex-col items-center justify-center gap-2"
        onClick={() => setOpenDialog(true)}
      >
        <h2 className="text-lg text-center font-bold text-primary flex items-center gap-1.5">
          <Sparkles className="h-5 w-5 animate-pulse text-primary" /> + Create Custom Interview
        </h2>
        <p className="text-xs text-slate-500 text-center">Configure advanced options like company, round type, difficulty, duration & coding challenges.</p>
      </div>

      <Dialog open={openDialog}>
        <DialogContent className="max-w-2xl bg-slate-900 border border-slate-800 text-slate-100">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary via-indigo-400 to-indigo-600 bg-clip-text text-transparent">
              Setup Your Advanced Mock Interview
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Customize the parameters below to experience a tailored interview round.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onSubmit} className="space-y-5 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300">Job Role / Position</label>
                <Input
                  onChange={(event) => setJobPosition(event.target.value)}
                  placeholder="Ex. Frontend Engineer"
                  required
                  className="bg-slate-950 border-slate-800 text-slate-100"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300">Target Company (Optional)</label>
                <Input
                  onChange={(event) => setCompany(event.target.value)}
                  placeholder="Ex. Google, Stripe"
                  className="bg-slate-950 border-slate-800 text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300">Job Description / Tech Stack (In Short)</label>
              <Textarea
                onChange={(event) => setJobDesc(event.target.value)}
                placeholder="Ex. React, TypeScript, Node.js, System Design"
                required
                className="bg-slate-950 border-slate-800 text-slate-100"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300">Years of Experience</label>
                <Input
                  onChange={(event) => setJobExperience(event.target.value)}
                  placeholder="Ex. 3"
                  type="number"
                  max="50"
                  required
                  className="bg-slate-950 border-slate-800 text-slate-100"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300">Difficulty</label>
                <select
                  onChange={(event) => setDifficulty(event.target.value)}
                  value={difficulty}
                  className="flex h-10 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  required
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="FAANG">FAANG</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300">Interview Round Type</label>
                <select
                  onChange={(event) => setInterviewType(event.target.value)}
                  value={interviewType}
                  className="flex h-10 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  required
                >
                  <option value="Technical">Technical</option>
                  <option value="HR">HR</option>
                  <option value="Behavioral">Behavioral</option>
                  <option value="Coding">Coding (Code Round)</option>
                </select>
              </div>
            </div>

            {resumes.length > 0 && (
              <div>
                <label className="text-xs font-semibold text-slate-300">Apply Resume Context</label>
                <select
                  onChange={(event) => setSelectedResumeId(event.target.value)}
                  value={selectedResumeId}
                  className="flex h-10 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <option value="none">None (No Resume Context)</option>
                  {resumes.map((res) => (
                    <option key={res.id} value={res.id}>
                      {res.resumeName} (ATS: {res.atsScore}%)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300">Number of Questions</label>
                <Input
                  onChange={(event) => setNumQuestions(Number(event.target.value))}
                  value={numQuestions}
                  type="number"
                  min="3"
                  max="15"
                  required
                  className="bg-slate-950 border-slate-800 text-slate-100"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300">Interview Duration (Minutes)</label>
                <Input
                  onChange={(event) => setDuration(Number(event.target.value))}
                  value={duration}
                  type="number"
                  min="5"
                  max="60"
                  required
                  className="bg-slate-950 border-slate-800 text-slate-100"
                />
              </div>
            </div>

            <div className="flex gap-4 justify-end pt-3">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpenDialog(false)}
                className="text-slate-400 hover:text-white"
              >
                Cancel
              </Button>
              <Button disabled={loading} type="submit" className="bg-primary hover:bg-primary/95 text-white">
                {loading ? (
                  <>
                    <LoaderCircle className="animate-spin h-4 w-4 mr-2" /> {progressStep}
                  </>
                ) : (
                  "Create Session"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AddNewInterview;
