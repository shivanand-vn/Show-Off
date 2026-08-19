import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Github,
  Linkedin,
  Code2,
  Sparkles,
  MapPin,
  TrendingUp,
  Moon,
  Sun,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { cityApi } from "../api/city";
import { userApi } from "../api/user";
import { AppSidebar, TopBar } from "../components/app/Shell";
import { CityCanvas } from "../components/city/CityCanvas";
import { MiniMap } from "../components/city/MiniMap";
import { BuildingDrawer } from "../components/city/BuildingDrawer";
import { CertificateModal } from "../components/app/CertificateModal";
import { DISTRICT_META, DISTRICT_LIST } from "../lib/scoring";
import { districtCenter } from "../lib/city-gen";
import { PlacedBuilding } from "../types";

function Gauge({ value, size = 130 }: { value: number; size?: number }) {
  const r = size / 2 - 8;
  const c = 2 * Math.PI * r;
  const off = c - (value / 100) * c;
  return (
    <svg width={size} height={size} className="rotate-[-90deg]">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth="6" fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="#a855f7"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={off}
        style={{ filter: "drop-shadow(0 0 6px rgba(168,85,247,0.7))" }}
      />
    </svg>
  );
}

export default function Dashboard() {
  const { user, profile, score, refreshMe } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [night, setNight] = useState(true);
  const [hovered, setHovered] = useState<{ b: PlacedBuilding; pos: { x: number; y: number } } | null>(null);
  const [selected, setSelected] = useState<PlacedBuilding | null>(null);
  const [focusTarget, setFocusTarget] = useState<{ x: number; z: number } | null>(null);
  const [showCert, setShowCert] = useState(false);

  useEffect(() => {
    if (profile && !profile.onboardingCompleted) {
      navigate("/onboarding");
    }
  }, [profile, navigate]);

  const { data: cityData, isLoading } = useQuery({
    queryKey: ["city-data"],
    queryFn: () => cityApi.getCityData(),
  });

  const syncMutation = useMutation({
    mutationFn: () => userApi.syncGithub(),
    onSuccess: (data) => {
      toast.success(`Synced @${data.login} — ${data.rank} · Lv ${data.level}`);
      queryClient.invalidateQueries({ queryKey: ["city-data"] });
      refreshMe();
    },
    onError: (err: any) => toast.error(err.message || "Failed to sync GitHub"),
  });

  const cityBuildings = cityData?.buildings ?? [];
  const meId = user?.id ?? "";
  const meBuilding = useMemo(() => cityBuildings.find((b) => b.user_id === meId), [cityBuildings, meId]);

  useEffect(() => {
    if (meBuilding && !focusTarget) {
      setFocusTarget({ x: meBuilding.x, z: meBuilding.z });
    }
  }, [meBuilding, focusTarget]);

  const meScore = score?.totalScore ?? 0;
  const meLevel = score?.level ?? 1;
  const meRank = score?.rankTitle ?? "Newcomer";
  const ghValue = score?.githubScore ?? 0;
  const liValue = score?.linkedinScore ?? 0;
  const lcValue = score?.leetcodeScore ?? 0;
  const maxPlat = Math.max(1, ghValue, liValue, lcValue);

  return (
    <div className="flex h-screen w-screen overflow-hidden text-white bg-[#05050f]">
      <AppSidebar />

      <main className="flex min-w-0 flex-1 flex-col">
        <TopBar />

        <div className="flex min-h-0 flex-1">
          {/* 3D METROPOLIS VIEWPORT */}
          <section className="relative flex-1 overflow-hidden p-4">
            <div className="relative h-full w-full overflow-hidden rounded-3xl border border-white/10 bg-[#05050f] shadow-2xl">
              {isLoading ? (
                <div className="grid h-full w-full place-items-center">
                  <div className="flex items-center gap-3 text-purple-400">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span>Rendering 3D Metropolis...</span>
                  </div>
                </div>
              ) : (
                <div className="absolute inset-0">
                  <CityCanvas
                    buildings={cityBuildings}
                    meId={meId}
                    focusTarget={focusTarget}
                    night={night}
                    onHover={(b, pos) => setHovered(b && pos ? { b, pos } : null)}
                    onSelect={(b) => setSelected(b)}
                  />
                </div>
              )}

              {/* HUD: District info & GitHub Sync button */}
              <div className="pointer-events-none absolute left-5 top-5 w-72 animate-fade-in">
                <div className="glass-strong pointer-events-auto relative overflow-hidden rounded-2xl p-4 shadow-xl">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[10px] font-semibold tracking-[0.18em] text-white/60">YOUR DISTRICT</div>
                      <div className="mt-1 font-display text-2xl font-bold text-gradient">
                        {meBuilding ? DISTRICT_META[meBuilding.district]?.label : "General"}
                      </div>
                      <div className="mt-1 flex items-center gap-1 text-[11px] text-white/60">
                        <MapPin className="h-3 w-3" /> {cityBuildings.length} citizens in city
                      </div>
                    </div>
                    <div className="relative">
                      <Gauge value={Math.min(100, (meScore / 9000) * 100)} size={76} />
                      <div className="absolute inset-0 grid place-items-center text-center">
                        <div className="font-display text-sm font-bold">L{meLevel}</div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => syncMutation.mutate()}
                    disabled={syncMutation.isPending}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-2.5 text-xs font-semibold shadow-lg shadow-purple-600/30 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50"
                  >
                    {syncMutation.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Github className="h-3.5 w-3.5" />
                    )}
                    Sync My GitHub Profile
                  </button>
                </div>
              </div>

              {/* District Filter Rail */}
              <div className="pointer-events-none absolute left-1/2 top-5 -translate-x-1/2">
                <div className="glass-strong pointer-events-auto flex items-center gap-1 rounded-2xl p-1 shadow-lg">
                  {DISTRICT_LIST.slice(0, 6).map((d) => {
                    const m = DISTRICT_META[d];
                    return (
                      <button
                        key={d}
                        onClick={() => {
                          const c = districtCenter(d);
                          setFocusTarget({ x: c.x, z: c.z });
                        }}
                        className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-medium hover:bg-white/10"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ background: m.color, boxShadow: `0 0 8px ${m.color}` }}
                        />
                        {m.label}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => navigate("/my-city")}
                    className="ml-1 flex items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-1.5 text-[11px] font-medium hover:bg-white/20"
                  >
                    Full screen ↗
                  </button>
                </div>
              </div>

              {/* Hover Tooltip */}
              {hovered && (
                <div
                  className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[120%] rounded-xl border border-white/15 bg-black/90 px-3 py-2 text-xs shadow-xl backdrop-blur-md"
                  style={{ left: hovered.pos.x, top: hovered.pos.y }}
                >
                  <div className="text-sm font-semibold text-white">{hovered.b.display_name ?? "Citizen"}</div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-white/60">
                    <span>{hovered.b.rank_title}</span>
                    <span>•</span>
                    <span>Lv {hovered.b.level}</span>
                  </div>
                </div>
              )}

              {/* Day / Night Toggle */}
              <div className="pointer-events-auto absolute bottom-5 left-5">
                <div className="glass-strong flex items-center gap-1 rounded-2xl p-1 shadow-lg">
                  <button
                    onClick={() => setNight(false)}
                    className={`grid h-8 w-8 place-items-center rounded-lg ${!night ? "bg-white/15" : ""}`}
                  >
                    <Sun className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setNight(true)}
                    className={`grid h-8 w-8 place-items-center rounded-lg ${night ? "bg-white/15" : ""}`}
                  >
                    <Moon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* MiniMap */}
              <div className="pointer-events-auto absolute bottom-5 right-5">
                <MiniMap
                  buildings={cityBuildings}
                  meId={meId}
                  hoveredId={hovered?.b.user_id ?? null}
                  selectedId={selected?.user_id ?? null}
                  onClickWorld={(x, z) => setFocusTarget({ x, z })}
                />
              </div>

              {/* Selected Building Drawer */}
              <BuildingDrawer
                building={selected}
                meLogin={profile?.githubUsername ?? null}
                onClose={() => setSelected(null)}
                onFlyTo={(x, z) => setFocusTarget({ x, z })}
              />
            </div>
          </section>

          {/* RIGHT STATS PANEL */}
          <aside className="flex w-[340px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-white/5 bg-black/30 px-4 py-4 backdrop-blur-xl scrollbar-none">
            {/* SCORE GAUGE CARD */}
            <div className="glass rounded-2xl p-5 border border-white/10">
              <div className="text-[10px] font-semibold tracking-[0.18em] text-purple-400">SHOWOFF SCORE</div>
              <div className="relative mx-auto mt-4 grid place-items-center">
                <Gauge value={Math.min(100, (meScore / 9000) * 100)} size={160} />
                <div className="absolute inset-0 grid place-items-center text-center">
                  <div>
                    <div className="font-display text-4xl font-bold tracking-tight text-white">
                      {meScore.toLocaleString()}
                    </div>
                    <div className="text-xs text-white/60">{meRank}</div>
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-center gap-1 text-xs font-medium text-emerald-400">
                <TrendingUp className="h-3 w-3" /> Level {meLevel} Citizen
              </div>
            </div>

            {/* PLATFORMS */}
            <div className="space-y-2">
              {[
                { icon: Github, name: "GitHub", value: ghValue, color: "from-fuchsia-500 to-purple-600" },
                { icon: Linkedin, name: "LinkedIn", value: liValue, color: "from-sky-400 to-blue-600" },
                { icon: Code2, name: "LeetCode", value: lcValue, color: "from-amber-400 to-orange-500" },
              ].map((p) => {
                const I = p.icon;
                return (
                  <div key={p.name} className="glass flex items-center gap-3 rounded-xl p-3 border border-white/5">
                    <div
                      className={`grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br ${p.color} shadow-lg`}
                    >
                      <I className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-white">{p.name}</div>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${p.color}`}
                          style={{ width: `${(p.value / maxPlat) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-xs font-semibold text-white">
                        {p.value.toLocaleString()}
                      </div>
                      <div className="text-[9px] text-white/40">pts</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Cryptographic Passport Button */}
            {profile?.githubUsername && (
              <button
                onClick={() => setShowCert(true)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-purple-500/40 bg-gradient-to-br from-purple-900/30 to-indigo-900/30 p-4 text-xs font-semibold text-purple-300 hover:bg-purple-900/50 shadow-lg"
              >
                <ShieldCheck className="h-4 w-4 text-purple-400" />
                <span>Export Cryptographic Passport (PDF)</span>
              </button>
            )}
          </aside>
        </div>
      </main>

      {showCert && profile?.githubUsername && (
        <CertificateModal username={profile.githubUsername} onClose={() => setShowCert(false)} />
      )}
    </div>
  );
}
