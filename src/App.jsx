import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Navbar from './pages/navbar'
import { Routes,Route } from 'react-router-dom'

import Dashboard from './pages/Dashboard'
import Ai_mock from './pages/Ai_mock'
import Result from './pages/Result'
import Test from './pages/Test'
import Login from './pages/Login'
import Quiz_page from './pages/Quiz_page'
import Codepage from './pages/Codepage'
import Result_sum from './pages/Result_sum'
import Quiz_show from './component/Quiz_show'
import Result_codesum from './pages/Result_codesum'
import Interview from './pages/Interview'
import Inter_Result from './pages/Inter_Result'

function App() {
  

  return (
    <>
    <Routes >
      <Route exact path='/' element={<Dashboard />}  />
      <Route path='/test' element={<Test />}  />
      <Route path='/Ai_mock' element={<Ai_mock />} />
      <Route path='/result' element={<Result />} />
      <Route path = '/login' element ={<Login />} />
      <Route path='/Quiz/:quizId' element={<Quiz_page />} />
      <Route path='/Code_quiz/:quizId' element={<Codepage />} />
      <Route path='/result/:quizId' element={<Result_sum />} />
      <Route path='/Quiz_show/:quizId' element={<Quiz_show />}  />
      <Route path='/result_code/:quizId' element={<Result_codesum />}  />
      <Route path='/interview/:topicId' element={<Interview />} />
      <Route path="/results/:sessionId" element={<Inter_Result />} />
      <Route path='/result/login' element={<Login />} />
    </Routes>
     
    </>
  )
} 

export default App
