"use client";

import { createContext, useContext, ReactNode } from "react";

// Define the shape of your user object for the UI
type UserProfile = {
  id: string;
  name: string | null;
  email: string;
} | null;

const AuthContext = createContext<UserProfile>(null);

export function AuthProvider({ 
  user, 
  children 
}: { 
  user: UserProfile; 
  children: ReactNode 
}) {
  return (
    <AuthContext.Provider value={user}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for easy access
export function useUser() {
  return useContext(AuthContext);
}