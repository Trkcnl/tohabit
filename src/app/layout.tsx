import "./globals.css";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { AuthProvider } from "@/components/providers/AuthProvider";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // 1. Get the session cookie
  const session = await getSession();
  
  let userProfile = null;

  // 2. If logged in, fetch their basic info ONE time
  if (session?.userId) {
    const user = await prisma.user.findUnique({
      where: { id: session.userId as string },
      select: { id: true, name: true, email: true } // Only select what UI needs
    });
    userProfile = user;
  }

  return (
    <html lang="en">
      <body>
        {/* 3. Wrap the app in the provider */}
        <AuthProvider user={userProfile}>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}