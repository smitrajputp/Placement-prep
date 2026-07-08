import { useEffect, useState } from "react";
import axios from "axios";

const Ai_inter = () => {
  


  const [answer, setAnswer] = useState("");

  return (
    <div className="h-screen bg-gray-100 flex flex-col">

      {/* HEADER */}
      <div className="flex justify-between items-center px-6 py-4 bg-white shadow">
        <h1 className="text-xl font-semibold">AI Mock Interview</h1>

        <div className="flex items-center gap-6">
          <span className="text-gray-600">Frontend Developer</span>
          <span className="text-red-500 font-semibold">⏱ 12:45</span>

          <button className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">
            End Interview
          </button>
        </div>
      </div>

      {/* MAIN */}
      <div className="flex flex-1 overflow-hidden">

        {/* LEFT PANEL */}
        <div className="w-1/2 bg-white border-r flex flex-col">

          {/* INTERVIEWER */}
          <div className="p-4 border-b">
            <h2 className="font-semibold text-lg">Interviewer</h2>
          </div>

          {/* QUESTION */}
          <div className="p-6">
            <p className="text-gray-800 text-lg leading-relaxed">
              Explain the concept of closures in JavaScript. Can you provide a real-world example?
            </p>
          </div>

          {/* CHAT HISTORY */}
          <div className="flex-1 overflow-y-auto px-6 pb-4 space-y-4">
            <div className="bg-gray-100 p-3 rounded-lg">
              <strong>AI:</strong> What is a closure?
            </div>

            <div className="bg-blue-100 p-3 rounded-lg self-end">
              <strong>You:</strong> Closure is when a function remembers its outer variables...
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="w-1/2 flex flex-col p-6 gap-4">

          <h2 className="font-semibold text-lg">Your Answer</h2>

          {/* INPUT */}
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer here..."
            className="flex-1 p-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* ACTIONS */}
          <div className="flex justify-between items-center">

            <button className="bg-gray-200 px-4 py-2 rounded-lg hover:bg-gray-300">
              🎤 Speak
            </button>

            <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
              Submit Answer
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}


export default Ai_inter