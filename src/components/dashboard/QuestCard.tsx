"use client";

import { useState } from "react";
import { submitQuestCompletion } from "@/app/actions/quest";
import { SkillCategory } from "@prisma/client";

// Define the shape of the data we expect
interface QuestProps {
  logId: string;
  title: string;
  description: string | null;
  xp: number;
  coins: number;
  category: SkillCategory;
  userId: string;
}

export default function QuestCard({ logId, title, description, xp, coins, category, userId }: QuestProps) {
  const [loading, setLoading] = useState(false);

  const handleComplete = async () => {
    setLoading(true);
    // Call the Server Action
    const result = await submitQuestCompletion(logId, userId);
    
    if (!result.success) {
      alert("Error: " + result.error);
      setLoading(false);
    }
    // If success, Next.js revalidatePath (in the action) will auto-refresh the UI
    // So we don't strictly need to set loading to false, the card will just vanish.
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 shadow-sm bg-white flex justify-between items-center mb-4">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-bold px-2 py-1 rounded bg-blue-100 text-blue-800">
            {category}
          </span>
          <h3 className="font-semibold text-lg text-gray-800">{title}</h3>
        </div>
        
        {description && <p className="text-gray-500 text-sm mb-2">{description}</p>}
        
        <div className="flex gap-4 text-sm font-medium">
          <span className="text-purple-600">+{xp} XP</span>
          <span className="text-yellow-600">+{coins} Coins</span>
        </div>
      </div>

      <button
        onClick={handleComplete}
        disabled={loading}
        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition-colors disabled:opacity-50"
      >
        {loading ? "..." : "Complete"}
      </button>
    </div>
  );
}