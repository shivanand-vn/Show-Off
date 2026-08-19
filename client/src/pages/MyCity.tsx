import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Search, Moon, Sun, Loader2 } from "lucide-react";
import { cityApi } from "../api/city";
import { useAuth } from "../context/AuthContext";
import { CityCanvas } from "../components/city/CityCanvas";
import { MiniMap } from "../components/city/MiniMap";
import { BuildingDrawer } from "../components/city/BuildingDrawer";
import { DISTRICT_LIST, DISTRICT_META } from "../lib/scoring";
import { districtCenter } from "../lib/city-gen";
import { PlacedBuilding } from "../types";

export default function MyCity() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [night, setNight] = useState(true);
  const [hovered, setHovered] = useState<{ b: PlacedBuilding; pos: { x: number; y: number } } | null>(null);
  const [selected, setSelected] = useState<PlacedBuilding | null>(null);
  const [focus, setFocus] = useState<{ x: number; z: number } | null>(null);
  const [query, setQuery] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["city-data"],
    queryFn: () => cityApi.getCityData(),
  });

  const buildings = data?.buildings ?? [];
  const meId = user?.id ?? "";

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return buildings
      .filter((b) => (b.display_name ?? "").toLowerCase().includes(q) || b.district.includes(q))
      .slice(0, 6);
  }, [query, buildings]);

  if (isLoading) {
    return (
      <div className="grid h-screen w-screen place-items-center bg-[#05050f] text-white">
        <div className="flex items-center gap-3 text-purple-400">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Generating full metropolis...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#05050f] text-white">
      {/* 3D World */}
      <div className="absolute inset-0">
        <CityCanvas
          buildings={buildings}
          meId={meId}
          focusTarget={focus}
          night={night}
          onHover={(b, pos) => setHovered(b && pos ? { b, pos } : null)}
          onSelect={(b) => setSelected(b)}
        />
      </div>

      {/* Top Floating Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-4 p-4">
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={() => navigate("/")}
            className="glass-strong flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold hover:bg-white/15 shadow-xl"
          >
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </button>
        </div>

        {/* Search */}
        <div className="pointer-events-auto relative w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search citizens & districts..."
            className="h-9 w-full rounded-xl border border-white/10 bg-black/60 pl-9 pr-3 text-xs placeholder:text-white/40 outline-none backdrop-blur-xl focus:border-purple-400 focus:ring-1 focus:ring-purple-400"
          />

          {results.length > 0 && (
            <div className="glass-strong absolute inset-x-0 top-11 z-20 overflow-hidden rounded-2xl border border-white/10 p-1 shadow-2xl">
              {results.map((r) => (
                <button
                  key={r.user_id}
                  onClick={() => {
                    setFocus({ x: r.x, z: r.z });
                    setSelected(r);
                    setQuery("");
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-white/10"
                >
                  <span className="font-semibold text-white">{r.display_name || "Citizen"}</span>
                  <span className="text-[10px] text-purple-300">{r.district.toUpperCase()}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* District Quick Bar */}
        <div className="pointer-events-auto flex items-center gap-1 glass-strong rounded-2xl p-1 shadow-xl">
          {DISTRICT_LIST.slice(0, 5).map((d) => {
            const m = DISTRICT_META[d];
            return (
              <button
                key={d}
                onClick={() => {
                  const c = districtCenter(d);
                  setFocus({ x: c.x, z: c.z });
                }}
                className="flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-medium hover:bg-white/10"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: m.color }} />
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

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
          buildings={buildings}
          meId={meId}
          hoveredId={hovered?.b.user_id ?? null}
          selectedId={selected?.user_id ?? null}
          onClickWorld={(x, z) => setFocus({ x, z })}
        />
      </div>

      {/* Building Drawer */}
      <BuildingDrawer
        building={selected}
        meLogin={profile?.githubUsername ?? null}
        onClose={() => setSelected(null)}
        onFlyTo={(x, z) => setFocus({ x, z })}
      />
    </div>
  );
}
