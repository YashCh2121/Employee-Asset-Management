import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../../Context/AuthContext'

function ProtectedRoute() {
  const { isAuthenticated, adminExists } = useAuth()

  if (!adminExists) {
    return <Navigate to="/signup" replace />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute