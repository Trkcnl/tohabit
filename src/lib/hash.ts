import { createHmac, randomBytes } from "crypto";

// Ideally store this in .env
const PEPPER = process.env.HASH_SECRET || "super-secret-app-key"; 

export function generateSalt() {
  return randomBytes(16).toString("hex"); // Creates a unique random string
}

export function hashPassword(password: string, salt: string) {
  // We combine the Password, the User's unique Salt, and the App's Secret (Pepper)
  const hash = createHmac("sha256", PEPPER)
    .update(password + salt)
    .digest("hex");
  return hash;
}