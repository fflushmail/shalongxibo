import React from 'react'

/**
 * AuthGate — Allows pass-through for both Guest mode and Authenticated users.
 * Never blocks users from learning or navigating the app.
 */
export default function AuthGate({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
