"use server";

import { purchaseReward } from "@/lib/game/economy";
import { revalidatePath } from "next/cache";



export async function buyItemAction(rewardId: string, userId: string) {
  try {
    const result = await purchaseReward(userId, rewardId);
    
    // Revalidate the dashboard or store page so the coin balance updates immediately
    revalidatePath("/store");
    revalidatePath("/dashboard");
    
    return { success: true, message: "Item purchased!" };
  } catch (error) {
    // Return the specific error message (e.g., "Insufficient funds") to the UI
    const errorMessage = error instanceof Error ? error.message : "Transaction failed";
    return { success: false, error: errorMessage };
  }
}