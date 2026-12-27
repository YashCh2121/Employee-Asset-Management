import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  FiHome, FiUsers, FiPackage, FiUserPlus,
  FiCornerUpLeft, FiTool, FiBarChart2
} from 'react-icons/fi'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: FiHome },
  { to: '/employees', label: 'Employees', icon: FiUsers },
  { to: '/assets', label: 'Assets', icon: FiPackage },
  { to: '/assign-asset', label: 'Assign Asset', icon: FiUserPlus },
  { to: '/returns', label: 'Returns', icon: FiCornerUpLeft },
  { to: '/maintenance', label: 'Maintenance', icon: FiTool },
  { to: '/reports', label: 'Reports', icon: FiBarChart2 },
]

function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Dark overlay (mobile only) */}
      {open && (
        <div
          onClick={onClose}
          className='fixed inset-0 top-16 z-30 bg-ink/40 lg:hidden'
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-16 z-30 w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-4 transition-transform
          lg:sticky lg:h-[calc(100vh-4rem)] lg:translate-x-0 lg:self-start
          ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <p className='mb-3 px-3 text-xs font-semibold uppercase tracking-wide text-slate-400'>Menu</p>
        <nav className='flex flex-col gap-1'>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-ink'
                }`
              }
            >
              <Icon className='text-lg' />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  )
}

export default Sidebar