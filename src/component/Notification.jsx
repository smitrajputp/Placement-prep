import { CrossIcon, X } from 'lucide-react';
import React, { useState } from 'react'

const Notification = () => {
    const[show1,setshow1] = useState(true)
    function dis1(){
        show1?setshow1():setshow1(true);
    }
  return (
    <div className={`flex flex-col absolute justify-center items-center mt-30 bg-white  -ml-200 h-90 w-130  `} >
        
          <h3>There are no Notification yet.</h3>
        
    </div>
  )
}

export default Notification