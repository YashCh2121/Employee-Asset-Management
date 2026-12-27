import React, { useState } from 'react'

import { Link, useNavigate } from 'react-router-dom'

import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiShield
} from 'react-icons/fi'

import { useAuth } from '../../../Context/AuthContext'


function Login() {

  const { login, adminExists } = useAuth()

  const navigate = useNavigate()

  const [email, setEmail] = useState('')

  const [password, setPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)

  const [error, setError] = useState('')

  const [loading, setLoading] = useState(false)


  const handleSubmit = async (e) => {

    e.preventDefault()

    setError('')

    if (!email.trim() || !password) {
      setError('Please enter email and password.')
      return
    }

    try {

      setLoading(true)

      await login(email, password)

      navigate('/', { replace: true })

    } catch (err) {

      setError(err.message)

    } finally {

      setLoading(false)

    }

  }


  if (!adminExists) {

    return (

      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">

        <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md w-full">

          <FiShield className="text-5xl text-blue-600 mx-auto mb-4" />

          <h2 className="text-2xl font-bold text-gray-800">
            No Admin Account Found
          </h2>

          <p className="text-gray-500 mt-3">
            Create your administrator account first.
          </p>

          <Link
            to="/signup"
            className="block mt-6 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
          >
            Create Admin Account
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
            Admin Login
          </h1>

          <p className="text-gray-500 text-sm mt-2">
            Login to manage your employee assets.
          </p>

        </div>


        <form onSubmit={handleSubmit} className="space-y-5">


          {/* Email */}

          <div>

            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>

            <div className="relative">

              <FiMail className="absolute left-3 top-3.5 text-gray-400" />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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

            {loading ? 'Logging in...' : 'Login'}

          </button>


        </form>

        <p className="text-center text-xs text-gray-400 mt-6">
          Authorized administrator access only.
        </p>

      </div>

    </div>

  )

}

export default Login