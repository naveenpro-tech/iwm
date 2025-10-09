/**
 * Authentication Adapter Interface
 * 
 * This file defines a cloud-agnostic interface for authentication operations.
 * You can swap between Supabase Auth, NextAuth.js, Auth0, Firebase Auth, or custom JWT
 * without changing application code.
 * 
 * WHY THIS EXISTS (ELI5):
 * Imagine you have a clubhouse with a door lock. You could use:
 * - A key lock (traditional auth)
 * - A fingerprint scanner (biometric auth)
 * - A keypad with a code (password auth)
 * 
 * This adapter is like a universal door system that works with ANY lock type.
 * You just say "let this person in" and it handles the details!
 */

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

/**
 * User information
 */
export interface User {
  id: string
  email: string
  name?: string
  avatar?: string
  emailVerified: boolean
  createdAt: Date
  metadata?: Record<string, any>
}

/**
 * Authentication session
 */
export interface Session {
  user: User
  accessToken: string
  refreshToken?: string
  expiresAt: Date
}

/**
 * Sign up credentials
 */
export interface SignUpCredentials {
  email: string
  password: string
  name?: string
  metadata?: Record<string, any>
}

/**
 * Sign in credentials
 */
export interface SignInCredentials {
  email: string
  password: string
}

/**
 * OAuth provider
 */
export type OAuthProvider = 'google' | 'github' | 'facebook' | 'twitter' | 'apple'

/**
 * Auth result
 */
export interface AuthResult<T = any> {
  data: T | null
  error: Error | null
}

/**
 * Authentication Adapter Interface
 */
export interface AuthAdapter {
  // User authentication
  signUp(credentials: SignUpCredentials): Promise<AuthResult<Session>>
  signIn(credentials: SignInCredentials): Promise<AuthResult<Session>>
  signOut(): Promise<AuthResult<boolean>>
  signInWithOAuth(provider: OAuthProvider): Promise<AuthResult<string>> // Returns redirect URL
  
  // Session management
  getSession(): Promise<AuthResult<Session>>
  refreshSession(): Promise<AuthResult<Session>>
  
  // User management
  getCurrentUser(): Promise<AuthResult<User>>
  updateUser(data: Partial<User>): Promise<AuthResult<User>>
  deleteUser(): Promise<AuthResult<boolean>>
  
  // Password management
  resetPassword(email: string): Promise<AuthResult<boolean>>
  updatePassword(newPassword: string): Promise<AuthResult<boolean>>
  
  // Email verification
  sendVerificationEmail(): Promise<AuthResult<boolean>>
  verifyEmail(token: string): Promise<AuthResult<boolean>>
}

// ============================================================================
// SUPABASE AUTH IMPLEMENTATION
// ============================================================================

/**
 * Supabase Auth Adapter
 */
export class SupabaseAuthAdapter implements AuthAdapter {
  private client: any

  constructor(supabaseUrl: string, supabaseKey: string) {
    // Initialize Supabase client
    // Note: Actual implementation would use @supabase/supabase-js
  }

  async signUp(credentials: SignUpCredentials): Promise<AuthResult<Session>> {
    try {
      const { data, error } = await this.client.auth.signUp({
        email: credentials.email,
        password: credentials.password,
        options: {
          data: {
            name: credentials.name,
            ...credentials.metadata,
          },
        },
      })

      if (error) throw error

      return {
        data: {
          user: this.mapUser(data.user),
          accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token,
          expiresAt: new Date(data.session.expires_at * 1000),
        },
        error: null,
      }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async signIn(credentials: SignInCredentials): Promise<AuthResult<Session>> {
    try {
      const { data, error } = await this.client.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      })

      if (error) throw error

      return {
        data: {
          user: this.mapUser(data.user),
          accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token,
          expiresAt: new Date(data.session.expires_at * 1000),
        },
        error: null,
      }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async signOut(): Promise<AuthResult<boolean>> {
    try {
      const { error } = await this.client.auth.signOut()
      return { data: !error, error }
    } catch (error) {
      return { data: false, error: error as Error }
    }
  }

  async signInWithOAuth(provider: OAuthProvider): Promise<AuthResult<string>> {
    try {
      const { data, error } = await this.client.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) throw error

      return { data: data.url, error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async getSession(): Promise<AuthResult<Session>> {
    try {
      const { data, error } = await this.client.auth.getSession()

      if (error) throw error
      if (!data.session) {
        return { data: null, error: new Error('No active session') }
      }

      return {
        data: {
          user: this.mapUser(data.session.user),
          accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token,
          expiresAt: new Date(data.session.expires_at * 1000),
        },
        error: null,
      }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async refreshSession(): Promise<AuthResult<Session>> {
    try {
      const { data, error } = await this.client.auth.refreshSession()

      if (error) throw error

      return {
        data: {
          user: this.mapUser(data.user),
          accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token,
          expiresAt: new Date(data.session.expires_at * 1000),
        },
        error: null,
      }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async getCurrentUser(): Promise<AuthResult<User>> {
    try {
      const { data, error } = await this.client.auth.getUser()

      if (error) throw error

      return { data: this.mapUser(data.user), error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async updateUser(userData: Partial<User>): Promise<AuthResult<User>> {
    try {
      const { data, error } = await this.client.auth.updateUser({
        email: userData.email,
        data: {
          name: userData.name,
          avatar: userData.avatar,
        },
      })

      if (error) throw error

      return { data: this.mapUser(data.user), error: null }
    } catch (error) {
      return { data: null, error: error as Error }
    }
  }

  async deleteUser(): Promise<AuthResult<boolean>> {
    try {
      const { error } = await this.client.auth.admin.deleteUser(
        (await this.getCurrentUser()).data?.id!
      )
      return { data: !error, error }
    } catch (error) {
      return { data: false, error: error as Error }
    }
  }

  async resetPassword(email: string): Promise<AuthResult<boolean>> {
    try {
      const { error } = await this.client.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      })
      return { data: !error, error }
    } catch (error) {
      return { data: false, error: error as Error }
    }
  }

  async updatePassword(newPassword: string): Promise<AuthResult<boolean>> {
    try {
      const { error } = await this.client.auth.updateUser({
        password: newPassword,
      })
      return { data: !error, error }
    } catch (error) {
      return { data: false, error: error as Error }
    }
  }

  async sendVerificationEmail(): Promise<AuthResult<boolean>> {
    try {
      const user = await this.getCurrentUser()
      if (!user.data) throw new Error('No user logged in')

      const { error } = await this.client.auth.resend({
        type: 'signup',
        email: user.data.email,
      })
      return { data: !error, error }
    } catch (error) {
      return { data: false, error: error as Error }
    }
  }

  async verifyEmail(token: string): Promise<AuthResult<boolean>> {
    try {
      const { error } = await this.client.auth.verifyOtp({
        token_hash: token,
        type: 'email',
      })
      return { data: !error, error }
    } catch (error) {
      return { data: false, error: error as Error }
    }
  }

  private mapUser(supabaseUser: any): User {
    return {
      id: supabaseUser.id,
      email: supabaseUser.email,
      name: supabaseUser.user_metadata?.name,
      avatar: supabaseUser.user_metadata?.avatar,
      emailVerified: !!supabaseUser.email_confirmed_at,
      createdAt: new Date(supabaseUser.created_at),
      metadata: supabaseUser.user_metadata,
    }
  }
}

// ============================================================================
// CUSTOM JWT AUTH IMPLEMENTATION (for self-hosted)
// ============================================================================

/**
 * Custom JWT Auth Adapter
 * For self-hosted solutions using JWT tokens
 */
export class JWTAuthAdapter implements AuthAdapter {
  private apiUrl: string

  constructor(apiUrl: string) {
    this.apiUrl = apiUrl
  }

  async signUp(credentials: SignUpCredentials): Promise<AuthResult<Session>> {
    // Implementation using custom API
    throw new Error('JWT adapter not yet implemented')
  }

  async signIn(credentials: SignInCredentials): Promise<AuthResult<Session>> {
    throw new Error('JWT adapter not yet implemented')
  }

  async signOut(): Promise<AuthResult<boolean>> {
    throw new Error('JWT adapter not yet implemented')
  }

  async signInWithOAuth(provider: OAuthProvider): Promise<AuthResult<string>> {
    throw new Error('JWT adapter not yet implemented')
  }

  async getSession(): Promise<AuthResult<Session>> {
    throw new Error('JWT adapter not yet implemented')
  }

  async refreshSession(): Promise<AuthResult<Session>> {
    throw new Error('JWT adapter not yet implemented')
  }

  async getCurrentUser(): Promise<AuthResult<User>> {
    throw new Error('JWT adapter not yet implemented')
  }

  async updateUser(data: Partial<User>): Promise<AuthResult<User>> {
    throw new Error('JWT adapter not yet implemented')
  }

  async deleteUser(): Promise<AuthResult<boolean>> {
    throw new Error('JWT adapter not yet implemented')
  }

  async resetPassword(email: string): Promise<AuthResult<boolean>> {
    throw new Error('JWT adapter not yet implemented')
  }

  async updatePassword(newPassword: string): Promise<AuthResult<boolean>> {
    throw new Error('JWT adapter not yet implemented')
  }

  async sendVerificationEmail(): Promise<AuthResult<boolean>> {
    throw new Error('JWT adapter not yet implemented')
  }

  async verifyEmail(token: string): Promise<AuthResult<boolean>> {
    throw new Error('JWT adapter not yet implemented')
  }
}

// ============================================================================
// FACTORY FUNCTION
// ============================================================================

/**
 * Create an auth adapter based on environment configuration
 */
export function createAuthAdapter(): AuthAdapter {
  const authType = process.env.AUTH_TYPE || 'supabase'

  switch (authType) {
    case 'supabase':
      return new SupabaseAuthAdapter(
        process.env.SUPABASE_URL!,
        process.env.SUPABASE_ANON_KEY!
      )
    
    case 'jwt':
      return new JWTAuthAdapter(process.env.API_URL!)
    
    default:
      throw new Error(`Unsupported auth type: ${authType}`)
  }
}

