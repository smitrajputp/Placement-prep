import React, { useEffect, useState } from "react";

const TestClock = ({ initialSeconds = 3661 }) => {
  const [time, setTime] = useState(initialSeconds);

  useEffect(() => {
    if (time <= 0) return;

    const interval = setInterval(() => {
      setTime(prev => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [time]);

  const hours = Math.floor(time / 3600);
  const minutes = Math.floor((time % 3600) / 60);
  const seconds = time % 60;

  return (
    <div className="flex gap-8 items-center justify-center  px-8 py-6 ">
      
      <div className="flex flex-col items-center">
        <span className="text-4xl font-semibold">
          {String(hours).padStart(2, "0")}
        </span>
        <span className="text-xs text-gray-400 mt-1">Hours</span>
      </div>

      <div className="flex flex-col ml-3 items-center">
        <span className="text-4xl font-semibold">
          {String(minutes).padStart(2, "0")}
        </span>
        <span className="text-xs text-gray-400 mt-1">Minutes</span>
      </div>
        
        

      <div className="flex flex-col ml-3 items-center">
        <span className="text-4xl font-semibold">
          {String(seconds).padStart(2, "0")}
        </span>
        <span className="text-xs text-gray-400 mt-1">Seconds</span>
      </div>

    </div>
  );
};

export default TestClock;
