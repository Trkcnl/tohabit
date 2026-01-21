// lib/game/economy.ts
import { prisma } from "@/lib/prisma"; // Your global prisma client
import { calculateGlobalLevel } from "./core";

/**
 * Handles the purchasing of a reward.
 * Performs validation and atomic database updates.
 */
export async function purchaseReward(userId: string, rewardId: string) {
  // 1. Fetch Reward and Player data in parallel for speed
  const [reward, player] = await Promise.all([
    prisma.reward.findUnique({ where: { id: rewardId } }),
    prisma.player.findUnique({ where: { userId: userId } }),
  ]);

  // 2. Validation Checks
  if (!reward) throw new Error("Reward not found");
  if (!player) throw new Error("Player profile not found");
  
  // Check availability
  if (!reward.isActive) {
    throw new Error("This reward is no longer available");
  }

  // Check Level Requirement
  if (calculateGlobalLevel(player.globalExperience) < reward.requiredLevel) {
    throw new Error(`Level ${reward.requiredLevel} required to unlock this.`);
  }

  // Check Affordability
  if (player.balance < reward.price) {
    throw new Error(`Insufficient funds. You need ${reward.price - player.balance} more coins.`);
  }

  // 3. Execute the Transaction
  return await prisma.$transaction(async (tx) => {
    
    // A. Deduct Coins from Player
    const updatedPlayer = await tx.player.update({
      where: { id: player.id },
      data: {
        balance: { decrement: reward.price },
      },
    });

    // B. Create the Purchase Record (Snapshotting data)
    const purchase = await tx.purchase.create({
      data: {
        playerId: player.id,
        rewardId: reward.id,
        snapshotCost: reward.price, // Store price in case Reward price changes
      },
    });

    // C. Create Ledger Entry (Negative Amount)
    await tx.transaction.create({
      data: {
        playerId: player.id,
        amount: -reward.price, // Negative because it's an expense
        description: `Purchased reward: ${reward.name}`,
        sourceType: "REWARD",
        sourceId: purchase.id,
      },
    });

    return { 
      success: true, 
      newBalance: updatedPlayer.balance, 
      purchaseId: purchase.id 
    };
  });
}