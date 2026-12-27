import React, {
  createContext,
  useContext,
  useState
} from 'react'

const AuthContext = createContext()

const ADMIN_KEY = 'employee_asset_admin'
const SESSION_KEY = 'employee_asset_session'

// Generate password hash
const hashPassword = async (password, salt) => {

  const encoder = new TextEncoder()

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  )

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode(salt),
      iterations: 100000,
      hash: 'SHA-256'
    },
    key,
    256
  )

  return Array.from(new Uint8Array(derivedBits))
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')

}


export const AuthProvider = ({ children }) => {

  const [isAuthenticated, setIsAuthenticated] = useState(
    () => sessionStorage.getItem(SESSION_KEY) === 'true'
  )

  const [adminExists, setAdminExists] = useState(
    () => Boolean(localStorage.getItem(ADMIN_KEY))
  )


  // Admin Signup
  const signup = async (name, email, password) => {

    if (localStorage.getItem(ADMIN_KEY)) {
      throw new Error('Admin account already exists.')
    }

    const salt = crypto.randomUUID()

    const passwordHash = await hashPassword(password, salt)

    const admin = {
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      salt
    }

    localStorage.setItem(ADMIN_KEY, JSON.stringify(admin))

    setAdminExists(true)

  }


  // Admin Login
  const login = async (email, password) => {

    const storedAdmin = localStorage.getItem(ADMIN_KEY)

    if (!storedAdmin) {
      throw new Error('Please create an admin account first.')
    }

    const admin = JSON.parse(storedAdmin)

    const passwordHash = await hashPassword(
      password,
      admin.salt
    )

    if (
      admin.email !== email.toLowerCase().trim() ||
      admin.passwordHash !== passwordHash
    ) {
      throw new Error('Invalid email or password.')
    }

    sessionStorage.setItem(SESSION_KEY, 'true')

    setIsAuthenticated(true)

  }


  // Logout
  const logout = () => {

    sessionStorage.removeItem(SESSION_KEY)

    setIsAuthenticated(false)

  }


  return (

    <AuthContext.Provider
      value={{
        isAuthenticated,
        adminExists,
        signup,
        login,
        logout
      }}
    >

      {children}

    </AuthContext.Provider>

  )

}


export const useAuth = () => {

  return useContext(AuthContext)

}