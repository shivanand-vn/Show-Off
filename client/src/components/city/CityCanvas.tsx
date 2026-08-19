import { useMemo, useRef, useState, useEffect, Suspense, ReactElement } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MapControls, Instances, Instance } from "@react-three/drei";
import * as THREE from "three";
import {
  DISTRICT_LIST,
  DISTRICT_META,
  districtCenter,
  generateAmbient,
  BLOCK_SIZE,
  ROAD_WIDTH,
} from "../../lib/city-gen";
import { PlacedBuilding, TechDistrict } from "../../types";

type SceneProps = {
  buildings: PlacedBuilding[];
  meId: string;
  focusTarget: { x: number; z: number } | null;
  onHover: (b: PlacedBuilding | null, screen: { x: number; y: number } | null) => void;
  onSelect: (b: PlacedBuilding) => void;
  night: boolean;
};

function DistrictGround() {
  return (
    <group>
      {/* Base ground plate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12000, 12000]} />
        <meshStandardMaterial color="#070713" roughness={1} metalness={0} />
      </mesh>
      {/* District colored aura circles */}
      {DISTRICT_LIST.map((d: TechDistrict) => {
        const c = districtCenter(d);
        return (
          <mesh key={d} rotation={[-Math.PI / 2, 0, 0]} position={[c.x, 0.05, c.z]}>
            <circleGeometry args={[1600, 64]} />
            <meshBasicMaterial color={DISTRICT_META[d].color} transparent opacity={0.07} />
          </mesh>
        );
      })}
      {/* Central plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
        <ringGeometry args={[160, 240, 64]} />
        <meshBasicMaterial color="#a78bfa" transparent opacity={0.45} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 0]}>
        <circleGeometry args={[160, 64]} />
        <meshBasicMaterial color="#1a103a" transparent opacity={0.85} />
      </mesh>
    </group>
  );
}

function Roads() {
  const lines = useMemo(() => {
    const segs: Array<{ x: number; z: number; w: number; d: number }> = [];
    for (const d of DISTRICT_LIST) {
      const c = districtCenter(d);
      const len = Math.hypot(c.x, c.z) + 1200;
      const angle = Math.atan2(c.z, c.x);
      segs.push({ x: Math.cos(angle) * len * 0.5, z: Math.sin(angle) * len * 0.5, w: len, d: 18 });
    }
    return segs.map((s, i) => ({
      ...s,
      rot: Math.atan2(s.z, s.x),
      key: i,
    }));
  }, []);

  return (
    <group>
      {DISTRICT_LIST.map((d: TechDistrict) => {
        const c = districtCenter(d);
        const spans: ReactElement[] = [];
        for (let i = -8; i <= 8; i++) {
          spans.push(
            <mesh key={`${d}h${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[c.x, 0.2, c.z + i * BLOCK_SIZE]}>
              <planeGeometry args={[BLOCK_SIZE * 17, ROAD_WIDTH]} />
              <meshBasicMaterial color="#1c1c2c" />
            </mesh>,
          );
          spans.push(
            <mesh key={`${d}v${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[c.x + i * BLOCK_SIZE, 0.2, c.z]}>
              <planeGeometry args={[ROAD_WIDTH, BLOCK_SIZE * 17]} />
              <meshBasicMaterial color="#1c1c2c" />
            </mesh>,
          );
        }
        return <group key={d}>{spans}</group>;
      })}
      {lines.map((s) => (
        <mesh key={s.key} rotation={[-Math.PI / 2, 0, -s.rot]} position={[s.x, 0.3, s.z]}>
          <planeGeometry args={[s.w, 2.5]} />
          <meshBasicMaterial color="#7c3aed" transparent opacity={0.55} />
        </mesh>
      ))}
    </group>
  );
}

function AmbientBuildings({ taken }: { taken: Set<string> }) {
  const items = useMemo(() => generateAmbient(taken, 100), [taken]);
  const groups = useMemo(() => {
    const map = new Map<string, typeof items>();
    for (const it of items) {
      const arr = map.get(it.district) ?? [];
      arr.push(it);
      map.set(it.district, arr);
    }
    return map;
  }, [items]);

  return (
    <>
      {[...groups.entries()].map(([district, list]) => {
        const meta = DISTRICT_META[district as keyof typeof DISTRICT_META] || DISTRICT_META.general;
        return (
          <Instances key={district} limit={Math.max(1, list.length)}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color={meta.color}
              emissive={meta.accent}
              emissiveIntensity={0.16}
              metalness={0.5}
              roughness={0.4}
            />
            {list.map((b, i) => (
              <Instance key={i} position={[b.x, b.height / 2, b.z]} scale={[b.width, b.height, b.depth]} />
            ))}
          </Instances>
        );
      })}
    </>
  );
}

function UserBuildings({
  buildings,
  meId,
  onHover,
  onSelect,
}: {
  buildings: PlacedBuilding[];
  meId: string;
  onHover: SceneProps["onHover"];
  onSelect: SceneProps["onSelect"];
}) {
  return (
    <group>
      {buildings.map((b) => {
        const isMe = b.user_id === meId;
        const color = isMe ? "#a78bfa" : `hsl(${b.hue}, 75%, 60%)`;
        const emissive = isMe ? "#7c3aed" : `hsl(${b.hue}, 90%, 35%)`;

        return (
          <group
            key={b.user_id}
            position={[b.x, 0, b.z]}
            rotation={[0, b.rotation, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHover(b, { x: e.clientX, y: e.clientY });
            }}
            onPointerOut={() => onHover(null, null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(b);
            }}
          >
            {/* Main tower */}
            <mesh position={[0, b.height / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[b.width, b.height, b.depth]} />
              <meshStandardMaterial
                color={color}
                emissive={emissive}
                emissiveIntensity={isMe ? 0.45 : 0.25}
                roughness={0.2}
                metalness={0.7}
              />
            </mesh>

            {/* Glowing rooftop beacon */}
            {isMe && (
              <mesh position={[0, b.height + 8, 0]}>
                <sphereGeometry args={[6, 16, 16]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            )}

            {/* Satellite Spire */}
            {(b.architecture?.spires ?? 0) > 0 && (
              <mesh position={[b.width / 3, b.height + 15, b.depth / 3]}>
                <cylinderGeometry args={[1, 2.5, 30, 8]} />
                <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.6} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

function CameraRig({ focusTarget }: { focusTarget: { x: number; z: number } | null }) {
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (focusTarget && controlsRef.current) {
      controlsRef.current.target.set(focusTarget.x, 0, focusTarget.z);
    }
  }, [focusTarget]);

  return (
    <MapControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      maxPolarAngle={Math.PI / 2.15}
      minDistance={100}
      maxDistance={4500}
    />
  );
}

export function CityCanvas({
  buildings,
  meId,
  focusTarget,
  night,
  onHover,
  onSelect,
}: SceneProps) {
  const taken = useMemo(() => {
    const s = new Set<string>();
    for (const b of buildings) {
      s.add(`${Math.round(b.x / BLOCK_SIZE) * BLOCK_SIZE},${Math.round(b.z / BLOCK_SIZE) * BLOCK_SIZE}`);
    }
    return s;
  }, [buildings]);

  return (
    <Canvas
      camera={{ position: [0, 800, 1100], fov: 45, near: 10, far: 15000 }}
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={[night ? "#05050f" : "#0d1117"]} />
      <fog attach="fog" args={[night ? "#05050f" : "#0d1117", 1000, 9000]} />

      <ambientLight intensity={night ? 0.35 : 0.85} />
      <directionalLight
        position={[400, 1200, 600]}
        intensity={night ? 0.8 : 1.5}
        color={night ? "#93c5fd" : "#ffffff"}
      />
      <pointLight position={[0, 400, 0]} intensity={1.5} color="#a855f7" distance={2500} />

      <Suspense fallback={null}>
        <DistrictGround />
        <Roads />
        <AmbientBuildings taken={taken} />
        <UserBuildings buildings={buildings} meId={meId} onHover={onHover} onSelect={onSelect} />
      </Suspense>

      <CameraRig focusTarget={focusTarget} />
    </Canvas>
  );
}
