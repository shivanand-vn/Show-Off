import React from "react";
import { DISTRICT_LIST, DISTRICT_META, districtCenter } from "../../lib/city-gen";
import { PlacedBuilding, TechDistrict } from "../../types";

type Props = {
  buildings: PlacedBuilding[];
  meId: string;
  hoveredId?: string | null;
  selectedId?: string | null;
  onClickWorld: (x: number, z: number) => void;
};

const VIEW = 8000;
const SIZE = 180;

export function MiniMap({ buildings, meId, hoveredId, selectedId, onClickWorld }: Props) {
  function toPx(v: number) {
    return ((v + VIEW / 2) / VIEW) * SIZE;
  }

  function handleClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const x = (px / SIZE) * VIEW - VIEW / 2;
    const z = (py / SIZE) * VIEW - VIEW / 2;
    onClickWorld(x, z);
  }

  return (
    <div className="glass-strong rounded-2xl p-3 shadow-2xl">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[10px] font-semibold tracking-[0.18em] text-white/70">METROPOLIS RADAR</span>
        <span className="text-[10px] text-white/40">{buildings.length} citizens</span>
      </div>
      <div
        onClick={handleClick}
        className="relative cursor-crosshair overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#0f0a24] to-[#1a103a]"
        style={{ width: SIZE, height: SIZE }}
      >
        {/* District radial blobs */}
        {DISTRICT_LIST.map((d: TechDistrict) => {
          const c = districtCenter(d);
          const r = (1600 / VIEW) * SIZE;
          return (
            <div
              key={d}
              className="absolute rounded-full opacity-30"
              style={{
                left: toPx(c.x) - r,
                top: toPx(c.z) - r,
                width: r * 2,
                height: r * 2,
                background: DISTRICT_META[d].color,
                filter: "blur(6px)",
              }}
            />
          );
        })}

        {/* Buildings markers */}
        {buildings.map((b) => {
          const isMe = b.user_id === meId;
          const isSel = selectedId === b.user_id;
          const isHov = hoveredId === b.user_id;
          const size = isMe ? 6 : isSel || isHov ? 4 : 2;
          return (
            <div
              key={b.user_id}
              className="absolute rounded-full"
              style={{
                left: toPx(b.x) - size / 2,
                top: toPx(b.z) - size / 2,
                width: size,
                height: size,
                background: isMe ? "#a78bfa" : `hsl(${b.hue}, 80%, 65%)`,
                boxShadow: isMe ? "0 0 8px #a78bfa" : isSel ? "0 0 6px #fff" : undefined,
              }}
            />
          );
        })}

        {/* Central crosshair */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40" />
      </div>
    </div>
  );
}
