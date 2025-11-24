import { useEffect, useState } from "react"

export default function Clock(){
    const [time, setTime] = useState(new Date())

    useEffect(() => {
      const timer = setInterval(() => {
        setTime(new Date())
      }, 1000)
  
      return () => clearInterval(timer)
    }, [])
  
    const formatTime = (date: Date) => {
      const hours = date.getHours().toString().padStart(2, '0')
      const minutes = date.getMinutes().toString().padStart(2, '0')
      return `${hours}:${minutes}`
    }
    return(
        <div className="flex flex-col justify-center items-center">
        <h1 className="text-8xl font-bold text-white drop-shadow-[0_0_20px_rgba(0,0,0,0.8)]">
          {formatTime(time)}
        </h1>
      </div>
    );
}