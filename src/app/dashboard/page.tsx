import { prisma } from "@/lib/prisma";
import QuestCard from "@/components/dashboard/QuestCard";
import { calculateGlobalLevel, calculateSkillLevel } from "@/lib/game/core";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

// MOCK: Replace this with your actual Auth check (e.g. NextAuth getServerSession)
async function getCurrentUserId() {
  // return session?.user?.id
  return "user_123"; 
}

export default async function DashboardPage() {
  const session = await getSession();

  if (!session || !session.userId) redirect("/login");
  const userId = session.userId as string 

  // 1. Fetch Player Data + Active Quests + Skills in parallel
  const player = await prisma.player.findUnique({
    where: { userId },
    include: {
      // Get ONLY active quests
      questLogs: {
        where: { state: "ACTIVE" },
        include: { quest: true }, // We need the details from the Blueprint
        orderBy: { claimedAt: "desc" },
      },
      skills: {
        orderBy: { experience: "desc" }
      }
    },
  });

  if (!player) {
    // Edge case: User logged in but no profile exists. 
    // Redirect to an setup page, or run the seed script we discussed earlier.
    return <div>Player profile not found.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      
      {/* --- HEADER SECTION --- */}
      <header className="mb-8 p-6 bg-slate-900 text-white rounded-xl shadow-lg">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
            <div className="flex gap-6">
              <div>
                <span className="block text-gray-400 text-xs uppercase tracking-wide">Level</span>
                <span className="text-2xl font-mono">{calculateGlobalLevel(player.globalExperience)}</span>
              </div>
              <div>
                <span className="block text-gray-400 text-xs uppercase tracking-wide">Balance</span>
                <span className="text-2xl font-mono text-yellow-400">{player.balance} 🪙</span>
              </div>
              <div>
                <span className="block text-gray-400 text-xs uppercase tracking-wide">Global XP</span>
                <span className="text-2xl font-mono text-purple-400">{player.globalExperience}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* --- LEFT COL: ACTIVE QUESTS --- */}
        <main className="md:col-span-2">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <span>⚔️</span> Active Quests
          </h2>
          
          {player.questLogs.length === 0 ? (
            <div className="text-center p-8 bg-gray-50 rounded-lg text-gray-500 border border-dashed border-gray-300">
              No active quests. <br/>
              <a href="/quests/new" className="text-blue-600 underline">Create one?</a>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {player.questLogs.map((log) => (
                <QuestCard
                  key={log.id}
                  userId={userId} // Pass userId for security check in Server Action
                  logId={log.id}
                  title={log.quest.name}
                  description={log.quest.description}
                  xp={log.snapshotExperienceReward}
                  coins={log.snapshotCoinReward}
                  category={log.quest.category}
                />
              ))}
            </div>
          )}
        </main>

        {/* --- RIGHT COL: SKILLS --- */}
        <aside>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <span>📊</span> Skills
          </h2>
          <div className="bg-white border rounded-xl p-4 shadow-sm">
            {player.skills.map(skill => (
              <div key={skill.id} className="mb-4 last:mb-0">
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-semibold text-gray-700 capitalize">
                    {skill.category.toLowerCase()}
                  </span>
                  <span className="text-gray-500">Lvl {calculateSkillLevel(skill.experience)}</span>
                </div>
                {/* Simple Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-2">
                  {/* Calculate rough % based on some math, or just visualize XP */}
                  <div 
                    className="bg-purple-600 h-2 rounded-full" 
                    style={{ width: `${Math.min(100, (skill.experience % 100))}%` }} 
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </aside>

      </div>
    </div>
  );
}