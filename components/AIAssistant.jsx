"use client";
import React, { useState } from "react";
import { Sparkles, X, MessageSquare, Send, BookOpen, Lightbulb, Compass, FileCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function AIAssistant({ currentQuestion, interviewType }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I am your InterviewAce Assistant. Click one of the quick actions below or ask me any question about the current topic, interview strategies, or resume edits."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (text, actionType = null) => {
    if (!text && !actionType) return;
    setLoading(true);

    const userMsg = { role: "user", content: text || `Triggered action: ${actionType}` };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentQuestion,
          interviewType,
          userMessage: text,
          action: actionType
        })
      });

      const data = await res.json();
      if (res.ok) {
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I encountered an issue: " + data.error }]);
      }
    } catch (e) {
      console.error(e);
      setMessages((prev) => [...prev, { role: "assistant", content: "Error connecting to AI assistant service." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[999] font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-[360px] h-[500px] shadow-2xl flex flex-col overflow-hidden mb-4"
          >
            {/* Header */}
            <div className="bg-slate-950 px-4 py-3.5 border-b border-slate-800 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                <span className="font-bold text-sm text-white">InterviewAce Pro Assistant</span>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed select-text ${
                      msg.role === "user"
                        ? "bg-primary text-white rounded-tr-none"
                        : "bg-slate-950 border border-slate-800 text-slate-300 rounded-tl-none"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-950 border border-slate-800 rounded-2xl rounded-tl-none px-3.5 py-2 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Action Chips */}
            <div className="px-4 py-2 border-t border-slate-800 bg-slate-950/40 flex flex-wrap gap-1.5 max-h-[120px] overflow-y-auto">
              <button
                onClick={() => sendMessage("Explain this question for me.", "explain_question")}
                disabled={loading}
                className="flex items-center gap-1 bg-slate-900 border border-slate-800 text-[10px] text-slate-300 rounded-full px-2.5 py-1 hover:border-primary/50 hover:text-white transition"
              >
                <BookOpen className="h-3 w-3 text-indigo-400" /> Explain Question
              </button>
              <button
                onClick={() => sendMessage("Give me a hint for this question.", "hint")}
                disabled={loading}
                className="flex items-center gap-1 bg-slate-900 border border-slate-800 text-[10px] text-slate-300 rounded-full px-2.5 py-1 hover:border-primary/50 hover:text-white transition"
              >
                <Lightbulb className="h-3 w-3 text-yellow-400" /> Get a Hint
              </button>
              <button
                onClick={() => sendMessage("Provide general tech career guidance.", "career_guidance")}
                disabled={loading}
                className="flex items-center gap-1 bg-slate-900 border border-slate-800 text-[10px] text-slate-300 rounded-full px-2.5 py-1 hover:border-primary/50 hover:text-white transition"
              >
                <Compass className="h-3 w-3 text-emerald-400" /> Career Guidance
              </button>
              <button
                onClick={() => sendMessage("Give me quick resume suggestions.", "resume_suggestions")}
                disabled={loading}
                className="flex items-center gap-1 bg-slate-900 border border-slate-800 text-[10px] text-slate-300 rounded-full px-2.5 py-1 hover:border-primary/50 hover:text-white transition"
              >
                <FileCheck className="h-3 w-3 text-pink-400" /> Resume Tips
              </button>
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask assistant something..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                disabled={loading}
              />
              <Button
                type="submit"
                disabled={loading || !input.trim()}
                className="bg-primary hover:bg-primary/95 text-white p-2 rounded-xl h-8 w-8 flex items-center justify-center"
              >
                <Send className="h-3.5 w-3.5" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="bg-primary text-white p-4 rounded-full shadow-lg flex items-center justify-center group relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-primary to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        {isOpen ? (
          <X className="h-6 w-6 relative z-10" />
        ) : (
          <Sparkles className="h-6 w-6 relative z-10 animate-pulse text-yellow-200" />
        )}
      </motion.button>
    </div>
  );
}
