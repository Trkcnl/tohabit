"use server";

import { completeQuestAction } from "@/lib/game/quests";
import { revalidatePath } from "next/cache";

export async function submitQuestCompletion(questLogId: string, userId: string) {
  try {
    const result = await completeQuestAction(questLogId);
    
    // Refresh the UI to show new coins/level
    revalidatePath("/dashboard"); 
    
    return result
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to complete quest" };
  }
}