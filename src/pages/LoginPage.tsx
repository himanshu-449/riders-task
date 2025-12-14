import type React from 'react'

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

// Mock user database
const MOCK_USERS = [
  {
    id: 1,
    username: 'emilys',
    password: 'emilyspass',
    email: 'emily@example.com',
    firstName: 'Emily',
    lastName: 'Johnson',
    gender: 'female',
    image: 'https://i.pravatar.cc/150?img=1',
    role: 'admin',
  },
  {
    id: 2,
    username: 'demo',
    password: 'demo123',
    email: 'demo@example.com',
    firstName: 'Demo',
    lastName: 'User',
    gender: 'male',
    image: 'https://i.pravatar.cc/150?img=2',
    role: 'user',
  },
]

// Generate mock JWT token
const generateMockToken = (user: any): string => {
  // In a real app, this would be generated server-side
  // This is a mock JWT structure (not a real JWT for security reasons)
  const mockToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(
    JSON.stringify({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 1800, // 30 minutes
    }),
  )}.mock-signature`

  return mockToken
}

// Mock API delay for realistic loading state
const mockApiDelay = () => new Promise((resolve) => setTimeout(resolve, 800))

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Simulate API delay
      await mockApiDelay()

      // Find user in mock database
      const user = MOCK_USERS.find(
        (u) => u.username === username && u.password === password,
      )

      if (!user) {
        setError('Invalid username or password')
        setLoading(false)
        return
      }

      // Generate mock JWT token
      const token = generateMockToken(user)

      // Create response data similar to real API
      const userData = {
        id: user.id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        gender: user.gender,
        image: user.image,
        token, // Include the JWT token
        role: user.role,
        expiresInMins: 30,
        // Add token properties similar to real JWT
        accessToken: token,
        refreshToken: `mock-refresh-token-${Date.now()}`,
      }

      // Store user data and token in localStorage
      localStorage.setItem('user', JSON.stringify(userData))
      localStorage.setItem('token', token)

      // For better security in production, consider using:
      // - httpOnly cookies for tokens
      // - Secure context storage (if available)

      // Store token with expiry
      const tokenExpiry = {
        value: token,
        expiry: Date.now() + 30 * 60 * 1000, // 30 minutes
      }
      localStorage.setItem('token_expiry', JSON.stringify(tokenExpiry))

      // Redirect to dashboard
      navigate('/dashboard')
    } catch (err) {
      setError('An error occurred. Please try again.')
      console.error('Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Optional: Add demo login for quick testing
  const handleDemoLogin = async () => {
    setUsername('emilys')
    setPassword('emilyspass')

    // Wait a moment for state to update
    setTimeout(() => {
      const event = { preventDefault: () => {} } as React.FormEvent
      handleLogin(event)
    }, 100)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center gap-2 mb-4">
            <div className="text-2xl font-bold text-orange-600">DEMO</div>
            <div className="text-sm text-muted-foreground">Company</div>
          </div>
          <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
          <CardDescription>
            Enter your credentials to access your account
          </CardDescription>
          {/* <CardDescription className="text-xs p-2 bg-amber-50 border border-amber-200 rounded">
            🔒 <strong>Mock Authentication Active</strong> - Using local JWT tokens
            instead of API
          </CardDescription> */}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="space-y-2">
              <Button
                type="submit"
                className="w-full bg-orange-600 hover:bg-orange-700"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full border-amber-300 text-amber-700 hover:bg-amber-50"
                onClick={handleDemoLogin}
                disabled={loading}
              >
                Quick Demo Login
              </Button>
            </div>
{/* 
            <div className="space-y-3 pt-4 border-t">
              <p className="text-xs font-medium text-muted-foreground">
                Available Test Accounts:
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 bg-gray-50 rounded">
                  <div className="font-medium">Admin User</div>
                  <div>
                    User: <span className="font-mono">emilys</span>
                  </div>
                  <div>
                    Pass: <span className="font-mono">emilyspass</span>
                  </div>
                </div>
                <div className="p-2 bg-gray-50 rounded">
                  <div className="font-medium">Regular User</div>
                  <div>
                    User: <span className="font-mono">demo</span>
                  </div>
                  <div>
                    Pass: <span className="font-mono">demo123</span>
                  </div>
                </div>
              </div>
            </div> */}
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
