import React from 'react'
import { BrainCircuit, PlusCircle, FileText, UploadCloud, ChevronRight, TrendingUp } from 'lucide-react'
import { currentUser } from '@clerk/nextjs/server'
import { db } from '@/utils/db'
import { UserResume, MockInterview } from '@/utils/schema'
import { eq, desc } from 'drizzle-orm'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import dynamic from 'next/dynamic'

const AddNewInterview = dynamic(() => import('./_components/AddNewInterview'), {
  ssr: false,
  loading: () => <div className="p-10 border border-slate-800 rounded-xl bg-secondary animate-pulse h-40 flex items-center justify-center text-slate-500">Loading interview builder...</div>
});

const Interviewlist = dynamic(() => import('./_components/Interviewlist'), {
  ssr: false,
  loading: () => <div className="p-6 border border-slate-800 rounded-xl bg-slate-900/40 animate-pulse h-44 flex items-center justify-center text-slate-500">Loading previous sessions...</div>
});

async function Dashboard() {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  if (!email) {
    return (
      <div className="py-8 text-center text-slate-400">
        <p>Please log in to view your dashboard.</p>
      </div>
    );
  }

  // Fetch resumes and interviews in parallel on the server
  const [resumes, interviews] = await Promise.all([
    db.select().from(UserResume).where(eq(UserResume.userEmail, email)).orderBy(desc(UserResume.id)),
    db.select().from(MockInterview).where(eq(MockInterview.createdBy, email)).orderBy(desc(MockInterview.id))
  ]);

  const latestResume = resumes[0] || null;

  return (
    <div className="py-8 text-slate-100 min-h-screen">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-slate-900 border border-slate-800 rounded-3xl p-8 mb-10 backdrop-blur-xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="absolute top-0 right-0 w-44 h-44 bg-primary/10 rounded-full blur-3xl"></div>
        <div>
          <div className="flex items-center gap-2 mb-2">
            <BrainCircuit className="h-6 w-6 text-primary animate-pulse" />
            <span className="text-xs bg-primary/25 border border-primary/45 rounded-full px-3 py-1 font-bold text-primary">InterviewAce Pro</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Evolve Your Interviewing Skills</h1>
          <p className="text-sm text-slate-400 mt-2 max-w-xl leading-relaxed">
            Configure custom interview rounds, upload PDF resumes for deep ATS evaluation, practice technical and coding rounds, and review real-time feedback scores.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Interview setup & list */}
        <div className="lg:col-span-2 space-y-10">
          <div>
            <h2 className='font-bold text-2xl mb-4 text-white flex items-center gap-2'>
              <PlusCircle className="h-6 w-6 text-primary" /> Setup Interview Session
            </h2>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <AddNewInterview initialResumes={resumes} />
            </div>
          </div>
          
          {/* Previous Interview list */}
          <div className="border-t border-slate-800/60 pt-8">
            <Interviewlist initialInterviews={interviews} />
          </div>
        </div>

        {/* Right Column: Resume Card & History */}
        <div className="lg:col-span-1 space-y-8">
          {/* Resume Analyzer Card */}
          <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl"></div>
            
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" /> Resume Analyzer
            </h3>

            {!latestResume ? (
              <div className="text-center py-6 border border-dashed border-slate-800 rounded-xl p-4 bg-slate-950/20">
                <UploadCloud className="h-10 w-10 text-slate-600 mx-auto mb-2" />
                <h4 className="font-semibold text-sm text-slate-300">No Resume Uploaded</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto mb-4">
                  Upload your CV to calculate your ATS scores and unlock customized mocks.
                </p>
                <Button asChild size="sm" className="bg-primary hover:bg-primary/95 text-white w-full">
                  <Link href="/dashboard/resume">Upload Resume</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                  <div className="truncate pr-2">
                    <p className="text-xs text-slate-500 font-bold uppercase registrar">Latest CV</p>
                    <p className="text-sm font-semibold text-white truncate max-w-[150px]">{latestResume.resumeName}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Uploaded {latestResume.createdAt}</p>
                  </div>
                  <Button asChild size="sm" variant="outline" className="bg-slate-900 hover:bg-slate-900 border-slate-800 text-xs text-slate-300">
                    <Link href="/dashboard/resume">Reanalyze</Link>
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-xl text-center">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">ATS Score</p>
                    <p className="text-2xl font-black text-primary mt-1">{latestResume.atsScore}%</p>
                  </div>
                  <div className="bg-slate-950/40 border border-slate-800/80 p-3 rounded-xl text-center">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Resume Score</p>
                    <p className="text-2xl font-black text-emerald-500 mt-1">{latestResume.resumeScore}%</p>
                  </div>
                </div>

                <Button asChild className="w-full bg-primary hover:bg-primary/95 text-white flex items-center justify-center gap-1.5 py-2.5 rounded-xl">
                  <Link href="/dashboard/resume">
                    View Detailed Feedback <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            )}
          </div>

          {/* Resume History List */}
          {resumes.length > 1 && (
            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-indigo-400" /> Resume Upload History
              </h3>
              <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
                {resumes.slice(1).map((res) => (
                  <Link 
                    key={res.id}
                    href="/dashboard/resume"
                    className="flex justify-between items-center p-2.5 bg-slate-950/40 border border-slate-800 rounded-xl hover:bg-slate-950/70 hover:border-slate-700 transition duration-200"
                  >
                    <div className="truncate pr-2">
                      <p className="text-xs font-semibold text-slate-200 truncate max-w-[140px]">{res.resumeName}</p>
                      <p className="text-[9px] text-slate-500 mt-0.5">{res.createdAt}</p>
                    </div>
                    <span className="text-xs font-bold text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full">
                      {res.atsScore}% ATS
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard;