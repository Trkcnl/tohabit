import {compareAsc, addDays} from "date-fns"
import { prisma } from "@/lib/prisma"; // Your global prisma client
import { calculateGlobalLevel, calculateStreakMultiplier } from "./core";
import { QuestState } from "@prisma/client";
import { authenticatedAction } from "../auth-action";

/**
 * Completes a quest instance (QuestLog).
 * Handles: Validation, XP/Coin awards, Level ups, Transactions.
 */
async function completeQuest(questLogId: string, userId: string) {
  // 1. Fetch the QuestLog to ensure it exists and belongs to user
  const questLog = await prisma.questLog.findUnique({
    where: { id: questLogId },
    include: { player: true, quest: true },
  });

  if (!questLog) throw new Error("Quest not found");
  if (questLog.playerId !== userId) throw new Error("Unauthorized");
  if (questLog.state === QuestState.COMPLETED) throw new Error("Already completed");

  const currentTime = new Date()
  // Check the deadline
  if (questLog.deadline && compareAsc(questLog.deadline, currentTime) < 0) {
    throw new Error("Deadline has passed!");
  }
  // Check the Recurrent quest reset
  if (questLog.nextResetAt && compareAsc(questLog.nextResetAt, currentTime) < 0) {
    throw new Error(`Recurrent Quest did not reset! Please wait until: ${questLog.nextResetAt}`);
  }


  // 2. Calculate Rewards (Apply Multipliers here if needed)
  const streakMult = calculateStreakMultiplier(questLog.player.currentStreak || 0);
  
  const xpAward = Math.floor(questLog.snapshotExperienceReward * streakMult);
  const coinAward = Math.floor(questLog.snapshotCoinReward * streakMult);

  // 3. Construct update payload for questlog (It is important to check recurrent quests)
  const payload =
    questLog.deadline
      ? {
          state: QuestState.COMPLETED,
          completedAt: currentTime,
          snapshotExperienceReward: xpAward,
          snapshotCoinReward: coinAward
        }
      : {
          lastGeneratedAt: currentTime,
          nextResetAt: addDays(
            currentTime,
            questLog.quest.recurrence === "DAILY" ? 1 : 7
          ),
          completedCount: {increment: 1},
          snapshotExperienceReward: {increment: xpAward},
          snapshotCoinReward: {increment: coinAward}
        };

  // 4. Perform everything in a SINGLE database transaction
  return await prisma.$transaction(async (tx) => {
    
    // A. Update the Log
    const updatedLog = await tx.questLog.update({
      where: { id: questLogId },
      data: payload,
    });

    // B. Update Player Stats (Total XP + Coins)
    const newGlobalXp = questLog.player.globalExperience + xpAward;
    const newLevel = calculateGlobalLevel(newGlobalXp);
    
    const updatedPlayer = await tx.player.update({
      where: { id: questLog.player.id },
      data: {
        globalExperience: { increment: xpAward },
        balance: { increment: coinAward },
      },
    });

    // C. Update the specific Skill Category (e.g., HEALTH)
    // We use upsert because the player might not have this skill entry yet
    await tx.playerSkill.upsert({
      where: {
        playerId_category: {
          playerId: questLog.player.id,
          category: questLog.quest.category,
        },
      },
      create: {
        playerId: questLog.player.id,
        category: questLog.quest.category,
        experience: 1,
      },
      update: {
        experience: { increment: 1 },
      },
    });

    // D. Create a Ledger Entry (Transaction History)
    await tx.transaction.create({
      data: {
        playerId: questLog.player.id,
        amount: coinAward,
        description: `Completed quest: ${questLog.quest.name}`,
        sourceType: "QUEST",
        sourceId: questLog.id,
      },
    });

    return { 
      questLog: updatedLog, 
      newLevel,
      rewards: { xp: xpAward, coins: coinAward } 
    };
  });
}

export const completeQuestAction = authenticatedAction(completeQuest);