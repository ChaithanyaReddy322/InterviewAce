import { Lightbulb, Volume2 } from 'lucide-react'
import React from 'react'

function QuestionsSections({activeQuestionIndex,mockInterViewQuestion}) {
    
   const textToSpeach=(text)=>{
    if('speechSynthesis' in window){
      const speech= new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(speech)
    }else{
      alert('Sorry, Your browser does not sport text to speech (recommended browser Chrome)')
    }

   }
  return mockInterViewQuestion&&(
    <div className='p-6 border border-slate-800 bg-slate-900/40 rounded-2xl shadow-md flex flex-col justify-between'>
        <div>
            <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-center'>
                {mockInterViewQuestion&&mockInterViewQuestion?.map((question,index)=>(
                     <h2 
                         key={index+1} 
                         className={`p-2.5 rounded-full text-xs md:text-sm text-center cursor-pointer transition-all duration-200 ${
                             activeQuestionIndex==index 
                             ? 'bg-primary text-white shadow-md font-semibold' 
                             : 'bg-slate-950/60 text-slate-400 border border-slate-800/80 hover:bg-slate-950 hover:text-slate-200'
                         }`}
                     >
                         Question #{index+1}
                     </h2>
                ))}
            </div>
            <h2 className='my-6 text-sm md:text-lg text-slate-200 leading-relaxed font-semibold'>
              <strong className="text-primary mr-1">Q.</strong> {mockInterViewQuestion[activeQuestionIndex]?.question}
            </h2>
            <Volume2 
              className='cursor-pointer text-slate-400 hover:text-slate-200 transition-colors h-5 w-5' 
              onClick={()=>textToSpeach(mockInterViewQuestion[activeQuestionIndex]?.question)} 
            />
        </div>
        <div className='border border-indigo-900/30 rounded-xl p-5 bg-indigo-950/15 mt-12'>
            <h2 className='flex gap-2 items-center text-indigo-400 font-bold text-sm'>
                <Lightbulb className="h-5 w-5"/>
                <strong>Note:</strong>
            </h2>
            <h2 className='my-2 text-xs md:text-sm text-slate-400 leading-relaxed'>
                {process.env.NEXT_PUBLIC_QUESTION_NOTE}
            </h2>
        </div>
    </div>
  )
}

export default QuestionsSections