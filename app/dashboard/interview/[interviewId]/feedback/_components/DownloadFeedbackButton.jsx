"use client";
import React, { useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DownloadFeedbackButton({ feedbackList, avgRating, interviewId }) {
  const [loading, setLoading] = useState(false);

  const handleDownloadPDF = async () => {
    setLoading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();
      
      // Page Title
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("InterviewAce Pro - AI Feedback Report", 20, 20);

      // Metadata
      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.text(`Interview Session ID: ${interviewId}`, 20, 30);
      doc.text(`Overall Score: ${avgRating} / 10`, 20, 36);
      doc.text(`Date Exported: ${new Date().toLocaleDateString()}`, 20, 42);

      doc.setLineWidth(0.5);
      doc.line(20, 48, 190, 48);

      let y = 58;
      feedbackList.forEach((item, index) => {
        if (y > 250) {
          doc.addPage();
          y = 20;
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        
        const questionLines = doc.splitTextToSize(`Q${index + 1}: ${item.question}`, 170);
        doc.text(questionLines, 20, y);
        y += (questionLines.length * 6);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        
        const userAnsLines = doc.splitTextToSize(`Your Answer: ${item.userAns || 'N/A'}`, 165);
        doc.text(userAnsLines, 25, y);
        y += (userAnsLines.length * 5) + 2;

        const feedbackLines = doc.splitTextToSize(`AI Evaluation: ${item.feedback || 'N/A'}`, 165);
        doc.text(feedbackLines, 25, y);
        y += (feedbackLines.length * 5) + 3;

        doc.setFont("helvetica", "bold");
        doc.text(`Rating: ${item.rating}/10`, 25, y);
        y += 12; // margin before next question
      });

      doc.save(`InterviewAce_Report_${interviewId}.pdf`);
    } catch (err) {
      console.error("Failed to generate PDF:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button 
      onClick={handleDownloadPDF} 
      disabled={loading}
      className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-2"
    >
      {loading ? (
        <>
          <LoaderCircle className="animate-spin h-4 w-4" /> Generating PDF...
        </>
      ) : (
        <>
          <Download className="h-4 w-4" /> Download PDF Report
        </>
      )}
    </Button>
  );
}
