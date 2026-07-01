"use client";
import React, { useState } from "react";
import Webcam from "react-webcam";
import { Button } from "@/components/ui/button";
import { WebcamIcon } from "lucide-react";

export default function WebcamSection() {
  const [webCamEnabled, setWebCamEnabled] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center p-5 border border-slate-800 rounded-xl bg-slate-900/40 backdrop-blur-md">
      {webCamEnabled ? (
        <div className="rounded-xl overflow-hidden border border-slate-700">
          <Webcam
            mirrored={true}
            style={{ height: 300, width: 300 }}
            onUserMedia={() => setWebCamEnabled(true)}
            onUserMediaError={() => setWebCamEnabled(false)}
          />
        </div>
      ) : (
        <>
          <WebcamIcon className="h-72 w-full my-7 p-20 bg-slate-950/40 rounded-xl border border-slate-800 text-slate-500" />
          <Button variant="outline" className="border-slate-800 text-slate-350 hover:text-white" onClick={() => setWebCamEnabled(true)}>
            Enable Web Cam and Microphone
          </Button>
        </>
      )}
    </div>
  );
}
