// lib/game/user.ts
import { prisma } from "@/lib/prisma";
import { SkillCategory, QuestState, Recurrence } from "@prisma/client";
import { createHmac } from "crypto";
import { generateSalt, hashPassword } from "../hash";

// Helper: The default categories every player starts with
const INITIAL_SKILLS = Object.values(SkillCategory);

/**
 * Registers a new user and sets up their entire game world.
 * This should be called by your Sign Up Form Server Action.
 */
export async function registerUser(email: string, passwordPlain: string, name: string) {
  // 1. Validation: Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error("User with this email already exists");
  }

  // 2. Security: Hash the password
  const salt = generateSalt()
  const hashedPassword = hashPassword(passwordPlain, salt)

  // 3. Transaction: Create User -> Player -> Skills -> Welcome Quest
  return await prisma.$transaction(async (tx) => {
    
    // A. Create the User (Auth Identity)
    const user = await tx.user.create({
      data: {
        email,
        password: hashedPassword,
        salt: salt,
        name,
      },
    });

    // B. Create the Player (Game Profile)
    const player = await tx.player.create({
      data: {
        userId: user.id,
      },
    });

    // C. Seed Initial Skills (Level 1, 0 XP)
    // We map over the enum to create an entry for every category
    for (const category of INITIAL_SKILLS) {
      await tx.playerSkill.create({
        data: {
          playerId: player.id,
          category: category,
        },
      });
    }

    // D. Create a "Welcome Quest" (The Blueprint)
    const welcomeQuest = await tx.quest.create({
      data: {
        name: "Creating a Quest",
        description: "Create a custom quest. After creating the quest you can claim your awards by clicking on 'Complete'.",
        category: SkillCategory.LEARNING, // Default category
        experienceReward: 50,
        coinReward: 10,
        creatorId: player.id, // They "own" their own quests
      },
    });

    // E. Create the active Instance (Log) so it appears on their Dashboard immediately
    await tx.questLog.create({
      data: {
        questId: welcomeQuest.id,
        playerId: player.id,
        snapshotExperienceReward: welcomeQuest.experienceReward,
        snapshotCoinReward: welcomeQuest.coinReward,
      },
    });

    return user;
  });
}