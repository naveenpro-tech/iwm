"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Film, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

export default function SignupForm() {
  const router = useRouter()
  const { signUp, user, loading: authLoading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  // Set page title
  useEffect(() => {
    document.title = 'Sign Up - Siddu Platform'
  }, [])

  // Redirect if already logged in (but don't wait for auth to load)
  useEffect(() => {
    if (user) {
      router.push('/')
    }
  }, [user, router])

  const validateForm = () => {
    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      return false
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return false
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters long')
      return false
    }

    if (fullName.length < 2) {
      setError('Please enter your full name')
      return false
    }

    return true
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess(false)

    if (!validateForm()) {
      setLoading(false)
      return
    }

    const { error } = await signUp(email, password, username, fullName)

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // Signup successful
    setSuccess(true)
    setLoading(false)

    // Since email verification is disabled, user is automatically logged in
    // Redirect to home page immediately
    router.push('/')
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-siddu-bg-dark via-siddu-bg-card to-siddu-bg-dark p-4">
        <Card className="w-full max-w-md bg-siddu-bg-card border-siddu-border">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
              <h2 className="text-2xl font-bold text-white">Account Created!</h2>
              <p className="text-siddu-text-muted">
                Your account has been successfully created. Redirecting to login...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-siddu-bg-dark via-siddu-bg-card to-siddu-bg-dark p-4">
      <Card className="w-full max-w-md bg-siddu-bg-card border-siddu-border">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <Film className="h-12 w-12 text-siddu-accent" />
          </div>
          <CardTitle className="text-2xl font-bold text-center text-white">
            Create an Account
          </CardTitle>
          <CardDescription className="text-center text-siddu-text-muted">
            Join the Siddu Platform community
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleSignup}>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="username" className="text-white">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="johndoe"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
                className="bg-siddu-bg-dark border-siddu-border text-white"
                minLength={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-white">Full Name</Label>
              <Input
                id="fullName"
                type="text"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                disabled={loading}
                className="bg-siddu-bg-dark border-siddu-border text-white"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-white">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="bg-siddu-bg-dark border-siddu-border text-white"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="bg-siddu-bg-dark border-siddu-border text-white"
                minLength={6}
              />
              <p className="text-xs text-siddu-text-muted">
                Must be at least 6 characters long
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-white">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
                className="bg-siddu-bg-dark border-siddu-border text-white"
                minLength={6}
              />
            </div>
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            <Button 
              type="submit" 
              className="w-full bg-siddu-accent hover:bg-siddu-accent/90 text-white" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Sign Up'
              )}
            </Button>

            <div className="text-center text-sm text-siddu-text-muted">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-siddu-accent hover:underline font-medium">
                Sign in
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}

