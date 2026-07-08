import { HomeIcon } from 'lucide-react'
import React from 'react'

const Dash_1 = () => {
  return (
    <div className='flex justify-between w-full items-center px-2 py-6 '>
        
            <div className='flex ml-3 '>
               <div className='h-10 w-10 bg-[#469afc] flex items-center justify-center border border-0 rounded-lg'>
                 <HomeIcon size={33} color='white' />
               </div> 
                <div className='-mt-1 ml-2'>
                    <h3 className='text-1xl font-bold'>Dashboard</h3>
                    <span className=''>all insight of your,check here</span>
                </div>
            </div>

            <div className='flex'>
                <HomeIcon size={15} className='mt-1' />
                <span className='ml-4'>/  </span><span className='ml-4 mr-10'> Dashboard</span>
            </div>
      
        

    </div>
  )
}

export default Dash_1