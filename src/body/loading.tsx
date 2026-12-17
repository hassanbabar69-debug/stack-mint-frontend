import { useEffect, useState } from "react";

interface loading {
    isloading : boolean
}
const Loading = ({isloading}:loading)=>{

    const steps = [
  'Checking if site is online',
  'Running performance audit',
  'Discovering pages and endpoints',
  'Testing forms',
  'Generating summary',
];

const [current , setCurrent] = useState<number>(0)

useEffect(()=>{

    if(!isloading){
        setCurrent(0)
        return;
    }

    const interval = setInterval(()=>{
        setCurrent((prev)=>(prev < steps.length - 1 ? prev + 1 : prev))
    } , 5000)

    return ()=>clearInterval(interval)

},[isloading])

 if (!isloading) return null;




    return(
        <>
        <div className="max-w-sm mx-auto space-y-3 text-left">
      {steps.map((step, i) => (
        <div key={step} className="flex items-center gap-3">
          {i < current ? (
            <span className="text-teal-600">✔</span>
          ) : i === current ? (
            <span className="animate-spin text-teal-400">⟳</span>
          ) : (
            <span className="text-slate-600">○</span>
          )}
          <span className={i <= current ? 'text-teal-400' : 'text-slate-600'}>
            {step}
          </span>
        </div>
      ))}
    </div>
        </>
    )

}

export default Loading;