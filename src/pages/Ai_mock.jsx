import React from 'react'
import Navbar from './navbar'
import Sidenav from './Sidenav'
import Ai_inter from '../component/Ai_inter.jsx'
import Index from './Index.jsx'

const Ai_mock = () => {
  return (
    < div className='flex  min-h-screen'>
  
     
      <div>
        <Navbar />
        
      </div>
      <div className='w-full h-screen  overflow-y-auto '>
       
        <div className='bg-[#f2f7fb] w-full'>
          <Index />

        </div>
      
      
      </div>    
        
  
    </div>
  )
}

export default Ai_mock