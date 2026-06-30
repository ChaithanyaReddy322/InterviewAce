import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import React from 'react'
import { Landmark, Calendar } from 'lucide-react'

function InterviewItemCard({interviewInfo}) {
   const router = useRouter()
   
   const onStart = () => {
      router.push(`/dashboard/interview/${interviewInfo?.mockId}`)
   }
   const onFeedback = () => {
      router.push(`/dashboard/interview/${interviewInfo.mockId}/feedback`)
   }
   
  return (
    <div className='border border-slate-800 bg-slate-900/40 backdrop-blur-md shadow-sm rounded-xl p-4 flex flex-col justify-between h-44 hover:border-primary/50 transition-all duration-300'>
        <div>
          <div className='flex justify-between items-start gap-2'>
            <h2 className='font-bold text-slate-100 text-base truncate flex-1'>{interviewInfo?.jobPosition}</h2>
            <span className='text-[10px] bg-primary/20 text-primary border border-primary/30 rounded-full px-2.5 py-0.5 font-bold uppercase tracking-wider'>
              {interviewInfo?.interviewType || "Technical"}
            </span>
          </div>
          <p className='text-xs text-slate-400 mt-1 flex items-center gap-1'>
            <Landmark className='h-3.5 w-3.5 text-slate-500' /> {interviewInfo?.company || "General"} • {interviewInfo?.jobExperience} Exp
          </p>
          <p className='text-[10px] text-slate-500 mt-2 flex items-center gap-1'>
            <Calendar className='h-3.5 w-3.5 text-slate-600' /> Created: {interviewInfo.createdAt}
          </p>
        </div>

        <div className='flex justify-between mt-4 gap-3'>
            <Button size="sm" variant="outline" className="w-full bg-slate-950 border-slate-800 text-slate-300 hover:text-white" onClick={onFeedback}>Feedback</Button>
            <Button size="sm" className="w-full bg-primary hover:bg-primary/95 text-white" onClick={onStart}>Start</Button>
        </div>
    </div>
  )
}

export default InterviewItemCard