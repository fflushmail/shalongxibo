import React, { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from 'firebase/auth'
import { auth, googleProvider } from '../firebase'

export interface UserProfile {
  uid: string
  displayName: string
  photoURL: string | null
  email?: string | null
  isGuest: boolean
}

interface AuthContextType {
  user: UserProfile | null
  firebaseUser: FirebaseUser | null
  loading: boolean
  networkUnavailable: boolean
  isGuest: boolean
  updateDisplayName: (name: string) => void
  signInWithEmail: (email: string, password: string) => Promise<void>
  signUpWithEmail: (email: string, password: string) => Promise<void>
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
}

const LOCAL_USER_NAME_KEY = 'shalong_user_nickname'
const AUTH_TIMEOUT_MS = 6000

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [networkUnavailable, setNetworkUnavailable] = useState(false)
  const [localDisplayName, setLocalDisplayName] = useState<string>(() => {
    return localStorage.getItem(LOCAL_USER_NAME_KEY) || '学习者'
  })

  useEffect(() => {
    const timer = setTimeout(() => {
      if (loading) {
        console.warn('[Auth] Firebase Auth timeout — using offline/guest mode')
        setNetworkUnavailable(true)
        setLoading(false)
      }
    }, AUTH_TIMEOUT_MS)

    const unsubscribe = onAuthStateChanged(
      auth,
      u => {
        clearTimeout(timer)
        setFirebaseUser(u)
        setLoading(false)
        setNetworkUnavailable(false)
      },
      err => {
        clearTimeout(timer)
        console.warn('[Auth] onAuthStateChanged error:', err)
        setNetworkUnavailable(true)
        setLoading(false)
      },
    )

    return () => {
      clearTimeout(timer)
      unsubscribe()
    }
  }, [])

  const updateDisplayName = (name: string) => {
    const trimmed = name.trim() || '学习者'
    setLocalDisplayName(trimmed)
    localStorage.setItem(LOCAL_USER_NAME_KEY, trimmed)
  }

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signUpWithEmail = async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email, password)
  }

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider)
  }

  const signOut = async () => {
    await firebaseSignOut(auth)
  }

  const isGuest = !firebaseUser

  const user: UserProfile = firebaseUser
    ? {
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || '学习者',
        photoURL: firebaseUser.photoURL,
        email: firebaseUser.email,
        isGuest: false,
      }
    : {
        uid: 'local_guest',
        displayName: localDisplayName,
        photoURL: null,
        email: null,
        isGuest: true,
      }

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        loading,
        networkUnavailable,
        isGuest,
        updateDisplayName,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
