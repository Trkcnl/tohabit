// components/Navbar.tsx
"use client";

import { useUser } from "@/components/providers/AuthProvider";

export default function Navbar() {
  const user = useUser(); // No async, no await, instant data

  if (!user) return <button>Login</button>;

  return <div>Welcome back, {user.name}!</div>;
}