import React from 'react'
import Result_code from '../component/Result_code'
import Navbar from './navbar'
import Sidenav from './Sidenav'

const Result_codesum = () => {
  return (
       <div className="flex h-screen overflow-hidden bg-[#f2f7fb]">

      {/* Sidebar */}
      <Navbar />
      {/* Main column */}
      <div className="flex flex-col flex-1 min-w-0">

        {/* Top bar */}
        <Sidenav />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Result_code/>
        </main>

      </div>
    </div>
  )
}

export default Result_codesum