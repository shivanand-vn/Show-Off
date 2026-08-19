import { useQuery } from "@tanstack/react-query";
import { Award, Lock, Check, Loader2 } from "lucide-react";
import { userApi } from "../api/user";
import { AppShell } from "../components/app/Shell";

export default function Achievements() {
  const { data, isLoading } = useQuery({
    queryKey: ["achievements"],
    queryFn: () => userApi.getAchievements(),
  });

  const unlocked = (data ?? []).filter((a) => a.unlocked).length;
  const points = (data ?? []).filter((a) => a.unlocked).reduce((s, a) => s + a.points, 0);

  return (
    <AppShell
      title="Achievements & Badges"
      subtitle={`${unlocked} unlocked · ${points.toLocaleString()} bonus score earned`}
    >
      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-white/60">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading achievements…
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(data ?? []).map((a) => (
            <div
              key={a.id}
              className={`glass relative overflow-hidden rounded-2xl p-5 border ${
                a.unlocked ? "border-purple-500/40 ring-neon" : "border-white/5"
              }`}
            >
              <div className="flex items-start justify-between">
                <div
                  className={`grid h-11 w-11 place-items-center rounded-xl ${
                    a.unlocked
                      ? "bg-gradient-to-br from-purple-500 to-indigo-600 shadow-lg text-white"
                      : "border border-white/10 bg-white/[0.04] text-white/40"
                  }`}
                >
                  {a.unlocked ? <Award className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                </div>
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white/60">
                  {a.category}
                </span>
              </div>

              <div className="mt-4 text-sm font-semibold text-white">{a.name}</div>
              <p className="mt-1 text-xs text-white/60">{a.description}</p>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-400"
                  style={{ width: `${a.pct}%` }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-[11px] text-white/50">
                <span>
                  {Math.min(a.value, a.target).toLocaleString()} / {a.target.toLocaleString()}
                </span>
                <span className="flex items-center gap-1 font-semibold text-purple-300">
                  {a.unlocked && <Check className="h-3 w-3 text-emerald-400" />}
                  +{a.points} pts
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
