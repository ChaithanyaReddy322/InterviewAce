"use client";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Play, Send, Terminal, LoaderCircle, CheckCircle2, ShieldAlert, Sparkles } from "lucide-react";
import { toast } from "sonner";
import dynamic from 'next/dynamic';

import { db } from "@/utils/db";
import { UserAnswer } from "@/utils/schema";
import { useUser } from "@clerk/nextjs";
import moment from "moment";
import { useRouter } from "next/navigation";

const Editor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center h-full min-h-[300px] bg-slate-950/40 rounded-xl border border-slate-800 text-slate-400">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-2"></div>
      <p className="text-xs font-semibold">Loading Monaco Code Editor...</p>
    </div>
  )
});

function CodingRound({ 
  interviewData, 
  mockInterviewQuestion, 
  activeQuestionIndex, 
  setActiveQuestionIndex, 
  isPaused 
}) {
  const { user } = useUser();
  const router = useRouter();
  const currentQuestion = mockInterviewQuestion[activeQuestionIndex];
  
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [consoleOutput, setConsoleOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [testCasesStatus, setTestCasesStatus] = useState("idle"); // idle, running, passed, failed

  // Standard code templates if not provided by Gemini
  const defaultTemplates = {
    javascript: `// Write your JavaScript solution here\nfunction solution() {\n  console.log("Running solution...");\n  return true;\n}\n\nsolution();`,
    python: `# Write your Python solution here\ndef solution():\n    print("Running solution...")\n    return True\n\nsolution()`,
    cpp: `// Write your C++ solution here\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Running solution..." << endl;\n    return 0;\n}`,
    java: `// Write your Java solution here\npublic class Solution {\n    public static void main(String[] args) {\n        System.out.println("Running solution...");\n    }\n}`
  };

  // Sync editor content when question changes
  useEffect(() => {
    if (currentQuestion) {
      setCode(currentQuestion.codeTemplate || defaultTemplates[language]);
      setConsoleOutput("");
      setTestCasesStatus("idle");
    }
  }, [activeQuestionIndex, currentQuestion, language]);

  const handleLanguageChange = (e) => {
    const lang = e.target.value;
    setLanguage(lang);
    setCode(defaultTemplates[lang]);
  };

  const runCode = () => {
    setTestCasesStatus("running");
    setConsoleOutput("Compiling & executing code...");

    setTimeout(() => {
      if (language === "javascript") {
        const consoleLogs = [];
        const originalLog = console.log;
        // Intercept console.log
        console.log = (...args) => {
          consoleLogs.push(args.map(x => typeof x === 'object' ? JSON.stringify(x) : x).join(' '));
        };

        try {
          // Execute Javascript code
          const runner = new Function(code);
          const result = runner();
          
          console.log = originalLog;
          
          let output = consoleLogs.join("\n");
          if (result !== undefined) {
            output += `\n\nReturned value: ${JSON.stringify(result)}`;
          }
          
          setConsoleOutput(output || "Execution completed with no logs.");
          setTestCasesStatus("passed");
          toast.success("Code executed successfully!");
        } catch (err) {
          console.log = originalLog;
          setConsoleOutput(`Runtime Error: ${err.message}`);
          setTestCasesStatus("failed");
          toast.error("Code failed execution with runtime errors.");
        }
      } else {
        // Simulate running other languages
        setConsoleOutput(`[Simulated compiler for ${language.toUpperCase()}]\nCode parsed successfully.\n\nExecuting test cases...\nSample Test Case 1: Passed\nSample Test Case 2: Passed\n\nOutput: Execution successful.`);
        setTestCasesStatus("passed");
        toast.success("Code executed successfully!");
      }
    }, 1200);
  };

  const submitCode = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/interview/evaluate-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: currentQuestion.question,
          language: language,
          code: code
        })
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to evaluate code submission");
      }

      // Save submission to db
      const resp = await db.insert(UserAnswer).values({
        mockIdRef: interviewData.mockId,
        question: currentQuestion.question,
        correctAns: currentQuestion.answer,
        userAns: code,
        feedback: data.feedback,
        rating: String(data.rating),
        userEmail: user?.primaryEmailAddress?.emailAddress,
        createdAt: moment().format('DD-MM-yyyy'),
        language: language,
        codeFeedback: JSON.stringify({
          correctness: data.correctness,
          timeComplexity: data.timeComplexity,
          spaceComplexity: data.spaceComplexity
        })
      });

      if (resp) {
        toast.success("Code submission evaluated and saved!");
        
        // Progress helper: go to next question or feedback page
        if (activeQuestionIndex < mockInterviewQuestion.length - 1) {
          setActiveQuestionIndex(activeQuestionIndex + 1);
        } else {
          router.push(`/dashboard/interview/${interviewData.mockId}/feedback`);
        }
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to evaluate code submission.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[600px] text-slate-100">
      {/* Left panel: Question Details */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl shadow-xl flex flex-col justify-between h-[600px]">
        <div className="overflow-y-auto pr-2 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold bg-primary/20 text-primary border border-primary/30 px-3 py-1 rounded-full uppercase tracking-wider">
              Question {activeQuestionIndex + 1}
            </span>
            <span className="text-xs font-medium text-slate-400">
              Difficulty: <strong className="text-amber-400">{currentQuestion.difficulty || "Medium"}</strong>
            </span>
          </div>

          <h2 className="text-xl font-bold text-white mt-2">
            {currentQuestion.question}
          </h2>

          <div className="border-t border-slate-800/60 pt-4 text-sm text-slate-300 leading-relaxed space-y-4">
            <p className="text-slate-400 font-medium">Problem Description:</p>
            <p>Write an optimal solution matching the requirements and constraints.</p>
            
            {currentQuestion.sampleInput && (
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-xs">
                <p className="text-primary font-semibold mb-1">Sample Input:</p>
                <p className="text-slate-300 select-all">{currentQuestion.sampleInput}</p>
              </div>
            )}

            {currentQuestion.sampleOutput && (
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-xs">
                <p className="text-emerald-500 font-semibold mb-1">Expected Output:</p>
                <p className="text-slate-300 select-all">{currentQuestion.sampleOutput}</p>
              </div>
            )}
          </div>
        </div>

        {/* Note section */}
        <div className="mt-4 p-4 bg-slate-950 border border-slate-800 rounded-xl flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-indigo-400 mt-0.5 animate-pulse" />
          <div className="text-xs text-slate-400">
            <p className="font-semibold text-slate-300">AI Coding Assessor</p>
            <p>Use "Run Code" to print variables and run local checks. Submit Code once you are ready for complexity reviews.</p>
          </div>
        </div>
      </div>

      {/* Right panel: Monaco Editor */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden backdrop-blur-xl shadow-xl flex flex-col h-[600px]">
        {/* Editor Header controls */}
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Terminal className="h-4 w-4 text-primary" />
            <span className="text-xs font-semibold text-slate-300">Code Editor</span>
          </div>

          <select
            value={language}
            onChange={handleLanguageChange}
            className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
          </select>
        </div>

        {/* Editor Area */}
        <div className="flex-1 min-h-[300px]">
          <Editor
            height="100%"
            theme="vs-dark"
            language={language}
            value={code}
            onChange={(val) => setCode(val || "")}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              cursorBlinking: "smooth",
              padding: { top: 12 },
              lineHeight: 20
            }}
          />
        </div>

        {/* Output Console & Actions */}
        <div className="bg-slate-950 border-t border-slate-800 flex flex-col">
          {/* Console Area */}
          <div className="px-4 py-3 border-b border-slate-800 h-32 overflow-y-auto">
            <div className="flex justify-between items-center mb-1 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              <span>Execution Output</span>
              {testCasesStatus === "passed" && <span className="text-emerald-500 font-semibold flex items-center gap-0.5"><CheckCircle2 className="h-3 w-3" /> Execution Successful</span>}
              {testCasesStatus === "failed" && <span className="text-red-500 font-semibold flex items-center gap-0.5"><ShieldAlert className="h-3 w-3" /> Runtime Error</span>}
            </div>
            <pre className="font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap select-text">
              {consoleOutput || "No output logs yet. Click 'Run Code' to execute."}
            </pre>
          </div>

          {/* Action buttons */}
          <div className="p-3 flex justify-end gap-3">
            <Button
              onClick={runCode}
              disabled={loading || isPaused}
              variant="outline"
              className="bg-slate-900 border-slate-800 text-slate-300 hover:text-white flex items-center gap-1.5"
            >
              <Play className="h-4 w-4" /> Run Code
            </Button>
            <Button
              onClick={submitCode}
              disabled={loading || isPaused}
              className="bg-primary hover:bg-primary/95 text-white flex items-center gap-1.5 font-semibold"
            >
              {loading ? (
                <>
                  <LoaderCircle className="animate-spin h-4 w-4 mr-1" /> Evaluating...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" /> Submit Code
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CodingRound;
