// lib/auth-action.ts
import { getSession } from "@/lib/session";

type AuthAction<T, R> = (userId: string, data: T) => Promise<R>;

/**
 * A Higher-Order Function that wraps game logic with a security check.
 * It ensures a user is logged in before running the logic.
 */
export function authenticatedAction<T, R>(
  action: AuthAction<T, R>
) {
  return async (data: T): Promise<{ success: boolean; data?: R; error?: string }> => {
    // 1. The Security Check (Runs once for everyone)
    const session = await getSession();

    if (!session || !session.userId) {
      return { success: false, error: "Unauthorized: Please log in." };
    }

    try {
      // 2. Run the actual Game Logic, passing the verified userId
      // Note: We cast userId to string because getSession verifies it exists
      const result = await action(session.userId as string, data);
      return { success: true, data: result };
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Internal Server Error";
      return { success: false, error: message };
    }
  };
}