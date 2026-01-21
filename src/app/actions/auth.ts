"use server";

import { registerUser } from "@/lib/game/user";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { timingSafeEqual } from "crypto";
import { createSession, deleteSession } from "@/lib/session";
import { hashPassword } from "@/lib/hash";

export async function signUpAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const name = formData.get("name") as string;

  if (!email || !password || !name) {
    return { error: "Missing fields" };
  }

  try {
    // This runs our massive transaction
    await registerUser(email, password, name);
    
    // If successful, redirect to login
    // (Or automatically log them in depending on your Auth setup)
  } catch (error) {
    console.error("Registration failed:", error);
    return { error: "Registration failed. Email might be in use." };
  }
  
  // Redirect needs to happen outside the try/catch block in Next.js Server Actions
  redirect("/login");
}
export async function login(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  // 1. Fetch User (and their salt!)
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) return { error: "Invalid credentials" };

  // 2. Re-create the hash using the INPUT password and STORED salt
  // Note: You need to add a 'salt' column to your User model in Prisma!
  const inputHash = hashPassword(password, user.salt);

  // 3. Compare
  if (inputHash !== user.password) { // user.password here is the stored hash
    return { error: "Invalid credentials" };
  }

  // 4. Create Session (AuthN complete)
  await createSession(user.id);
  
  redirect("/dashboard");
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}