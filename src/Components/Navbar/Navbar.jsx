import React from 'react'
import { useNavigate } from 'react-router-dom'
import { FiMenu, FiBox, FiLogOut } from 'react-icons/fi'
import { useAuth } from '../../Context/AuthContext'

function Navbar({ onMenuClick }) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className='sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6'>
      <button
        type='button'
        onClick={onMenuClick}
        aria-label='Open menu'
        className='btn btn-secondary btn-sm lg:hidden'
      >
        <FiMenu className='text-lg' />
      </button>

      <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink text-white'>
        <FiBox />
      </div>

      <div className='min-w-0 leading-tight'>
        <h1 className='truncate text-base font-bold text-ink sm:text-lg'>Employee Asset Management</h1>
        <p className='hidden text-xs text-slate-500 sm:block'>Track assets, assignments and maintenance</p>
      </div>

      <button type='button' onClick={handleLogout} className='btn btn-danger btn-sm ml-auto'>
        <FiLogOut />
        <span className='hidden sm:inline'>Logout</span>
      </button>
    </header>
  )
}

export default Navbar