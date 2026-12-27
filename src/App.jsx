import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'

import { AuthProvider } from './Context/AuthContext'
import ProtectedRoute from './Components/Auth/ProtectedRoute/ProtectedRoute'
import Signup from './Components/Auth/SignUp/SignUp'
import Login from './Components/Auth/LogIn/LogIn'

import Navbar from './Components/Navbar/Navbar'
import Sidebar from './Components/Sidebar/Sidebar'
import Assets from './Pages/Assets/Assets'
import AssignAsset from './Pages/AssignAsset/AssignAsset'
import Dashboard from './Pages/Dashboard/Dashboard'
import Employees from './Pages/Employees/Employees'
import Maintenance from './Pages/Maintenance/Maintenance'
import Reports from './Pages/Reports/Reports'
import Returns from './Pages/Returns/Returns'

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className='min-h-screen bg-canvas'>
      <Navbar onMenuClick={() => setSidebarOpen((prev) => !prev)} />

      <div className='flex'>
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className='min-w-0 flex-1 p-4 sm:p-6 lg:p-8'>
          <div className='mx-auto w-full max-w-7xl'>
            <Routes>
              <Route path='/' element={<Navigate to='/dashboard' replace />} />
              <Route path='/dashboard' element={<Dashboard />} />
              <Route path='/employees' element={<Employees />} />
              <Route path='/assets' element={<Assets />} />
              <Route path='/assign-asset' element={<AssignAsset />} />
              <Route path='/returns' element={<Returns />} />
              <Route path='/maintenance' element={<Maintenance />} />
              <Route path='/reports' element={<Reports />} />
              <Route path='*' element={<Navigate to='/dashboard' replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path='/signup' element={<Signup />} />
          <Route path='/login' element={<Login />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route path='/*' element={<MainLayout />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App