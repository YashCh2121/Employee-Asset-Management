import React, { useState } from 'react'

import { Link, useNavigate } from 'react-router-dom'

import {
  FiUser,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiShield
} from 'react-icons/fi'

import { useAuth } from '../../../Context/AuthContext'


function Signup() {

  const { signup, adminExists } = useAuth()

  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const [showPassword, setShowPassword] = useState(false)

  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [error, setError] = useState('')

  const [loading, setLoading] = useState(false)


  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })

  }


  const handleSubmit = async (e) => {

    e.preventDefault()

    setError('')

    const { name, email, password, confirmPassword } = formData

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill all fields.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {

      setLoading(true)

      await signup(name.trim(), email, password)

      navigate('/login', { replace: true })

    } catch (err) {

      setError(err.message)

    } finally {

      setLoading(false)

    }

  }


  if (adminExists) {

    return (

      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">

        <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md w-full">

          <FiShield className="text-5xl text-blue-600 mx-auto mb-4" />

          <h2 className="text-2xl font-bold text-gray-800">
            Admin Already Registered
          </h2>

          <p className="text-gray-500 mt-3">
            An administrator account already exists.
          </p>

          <Link
            to="/login"
            className="block mt-6 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
          >
            Go to Login
          </Link>

        </div>

      </div>

    )

  }


  return (

    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 sm:p-8">

        <div className="text-center mb-8">

          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto text-3xl">

            <FiShield />

          </div>

          <h1 className="text-2xl font-bold text-gray-800 mt-5">
            Create Admin Account
          </h1>

          <p className="text-gray-500 text-sm mt-2">
            Register your administrator account to get started.
          </p>

        </div>


        <form onSubmit={handleSubmit} className="space-y-5">


          {/* Name */}

          <div>

            <label className="block text-sm font-medium text-gray-700 mb-2">
              Admin Name
            </label>

            <div className="relative">

              <FiUser className="absolute left-3 top-3.5 text-gray-400" />

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                className="w-full border border-gray-300 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>

          </div>


          {/* Email */}

          <div>

            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>

            <div className="relative">

              <FiMail className="absolute left-3 top-3.5 text-gray-400" />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="admin@example.com"
                className="w-full border border-gray-300 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>

          </div>


          {/* Password */}

          <div>

            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>

            <div className="relative">

              <FiLock className="absolute left-3 top-3.5 text-gray-400" />

              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                className="w-full border border-gray-300 rounded-lg py-3 pl-10 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-gray-500"
              >

                {showPassword ? <FiEyeOff /> : <FiEye />}

              </button>

            </div>

          </div>


          {/* Confirm Password */}

          <div>

            <label className="block text-sm font-medium text-gray-700 mb-2">
              Confirm Password
            </label>

            <div className="relative">

              <FiLock className="absolute left-3 top-3.5 text-gray-400" />

              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                className="w-full border border-gray-300 rounded-lg py-3 pl-10 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-3.5 text-gray-500"
              >

                {showConfirmPassword ? <FiEyeOff /> : <FiEye />}

              </button>

            </div>

          </div>


          {error && (

            <p className="text-red-600 bg-red-50 p-3 rounded-lg text-sm">
              {error}
            </p>

          )}


          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60 transition"
          >

            {loading ? 'Creating Account...' : 'Create Admin Account'}

          </button>


        </form>

        <p className="text-center text-sm text-gray-500 mt-6">

          Already registered?

          <Link to="/login" className="text-blue-600 font-semibold ml-1">
            Login
          </Link>

        </p>

      </div>

    </div>

  )

}

export default Signup