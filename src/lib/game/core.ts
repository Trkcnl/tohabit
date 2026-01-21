// lib/game/core.ts

// CONSTANTS
export const GLOBAL_LEVEL_CONSTANT = 100; // How hard is it to level up?
export const GLOBAL_MAX_LEVEL = 100;
export const SKILL_LEVEL_CONSTANT = 13;
export const SKILL_MAX_LEVEL = 13;

/**
 * Calculates the level based on total experience.
 */
export function calculateGlobalLevel(totalXp: number): number {
  if (totalXp < 0) return 1;
  const level = Math.floor(Math.sqrt(totalXp / GLOBAL_LEVEL_CONSTANT));
  return Math.max(1, Math.min(level, GLOBAL_MAX_LEVEL));
}

export function calculateSkillLevel(totalXp: number): number {
  if (totalXp < 0) return 1;
  const level = Math.floor(Math.log2(totalXp / SKILL_LEVEL_CONSTANT + 1));
  return Math.max(1, Math.min(level, SKILL_MAX_LEVEL))
}

/**
 * Calculates XP required to reach the NEXT level.
 */
export function getXpForNextGlobalLevel(currentLevel: number): number {
  const nextLevel = currentLevel + 1;
  return nextLevel * nextLevel * GLOBAL_LEVEL_CONSTANT;
}

export function getXpForNextSkillLevel(currentLevel: number): number {
  const nextLevel = currentLevel + 1;
  return (Math.pow(2, nextLevel - 1)) * GLOBAL_LEVEL_CONSTANT;
}

/**
 * Returns a streak multiplier based on consecutive days.
 * Example: 7 day streak = 1.5x rewards
 */
export function calculateStreakMultiplier(streakDays: number): number {
  if (streakDays < 3) return 1.0;
  if (streakDays < 7) return 1.2;
  return 1.5;
}