"use client";

import React, { useState, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import {
  ArrowLeft,
  Calendar,
  Compass,
  Sun,
  Sunset,
  Moon,
  Move,
} from "lucide-react";
import { Apartment, LightingMode } from "@/data/residences";

type RoomKey = "living" | "bedroom" | "terrace";

interface RoomTour360Props {
  apartment: Apartment | null;
  lighting: LightingMode;
  onChangeLighting: (mode: LightingMode) => void;
  onBack: () => void;
  onBookViewing: () => void;
}

const ROOMS: {
  key: RoomKey;
  label: string;
  subtitle: string;
  specs: string;
}[] = [
  {
    key: "living",
    label: "Living + Kitchen",
    subtitle: "Grand Corner Salon & Travertine Culinary Island",
    specs: "26′ × 18′ · 11′ 6″ Ceilings · South-West Skyline",
  },
  {
    key: "bedroom",
    label: "Primary Bedroom",
    subtitle: "Panoramic Primary Suite & Oak Slat Gallery",
    specs: "18′ × 15′ · Motorized Acoustic Shades · Sunrise Aspect",
  },
  {
    key: "terrace",
    label: "Sky Terrace",
    subtitle: "Cantilevered Sunset Loggia & Limestone Firepit",
    specs: "340 sq ft · Frameless Glass Balustrade · Heated Stone",
  },
];

function SkylineBackdrop({ lighting }: { lighting: LightingMode }) {
  const skyColor =
    lighting === "day"
      ? "#9fc0dc"
      : lighting === "sunset"
      ? "#2d1d2d"
      : "#060811";

  const buildings = useMemo(
    () => [
      { pos: [-16, -1.5, -24] as [number, number, number], size: [4, 14, 4] as [number, number, number] },
      { pos: [-9, -1, -26] as [number, number, number], size: [3.5, 19, 3.5] as [number, number, number] },
      { pos: [-2, -2, -28] as [number, number, number], size: [5, 16, 4] as [number, number, number] },
      { pos: [7, -1, -25] as [number, number, number], size: [4.2, 22, 4] as [number, number, number] },
      { pos: [15, -2, -23] as [number, number, number], size: [4, 15, 4] as [number, number, number] },
      { pos: [22, -2, -12] as [number, number, number], size: [4, 17, 4] as [number, number, number] },
      { pos: [24, -1, 0] as [number, number, number], size: [4, 14, 4] as [number, number, number] },
      { pos: [-23, -1, -8] as [number, number, number], size: [4, 16, 4] as [number, number, number] },
    ],
    []
  );

  return (
    <group>
      <color attach="background" args={[skyColor]} />
      {lighting === "night" && (
        <Stars radius={50} depth={20} count={900} factor={2.2} saturation={0} fade />
      )}
      {buildings.map((b, i) => (
        <mesh key={i} position={b.pos}>
          <boxGeometry args={b.size} />
          <meshStandardMaterial
            color={
              lighting === "day"
                ? "#7c92a8"
                : lighting === "sunset"
                ? "#221926"
                : "#0c111d"
            }
            emissive={lighting === "night" ? "#c9a86a" : "#000000"}
            emissiveIntensity={lighting === "night" ? 0.14 : 0}
            roughness={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}

function LivingKitchenRoom({ lighting }: { lighting: LightingMode }) {
  const warmLamp = lighting === "day" ? 1.4 : lighting === "sunset" ? 2.8 : 4.2;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[11, 9]} />
        <meshStandardMaterial color="#8f7455" roughness={0.55} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.6, 0]}>
        <planeGeometry args={[11, 9]} />
        <meshStandardMaterial color="#e8e3d9" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.8, 4.5]}>
        <boxGeometry args={[11, 3.6, 0.2]} />
        <meshStandardMaterial color="#2a2622" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.95, 4.35]}>
        <boxGeometry args={[2.5, 1.4, 0.06]} />
        <meshStandardMaterial color="#c9a86a" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.95, 4.31]}>
        <boxGeometry args={[2.3, 1.2, 0.04]} />
        <meshStandardMaterial color="#1a1816" roughness={0.85} />
      </mesh>
      <mesh position={[5.5, 1.8, 0]}>
        <boxGeometry args={[0.2, 3.6, 9]} />
        <meshStandardMaterial color="#23201d" roughness={0.65} />
      </mesh>
      <mesh position={[5.1, 1.6, -0.5]}>
        <boxGeometry args={[0.65, 3.1, 4.8]} />
        <meshStandardMaterial color="#3c3228" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[4.76, 1.45, -0.5]}>
        <boxGeometry args={[0.04, 0.72, 3.2]} />
        <meshStandardMaterial
          color="#efe7da"
          emissive="#ffcf87"
          emissiveIntensity={lighting === "day" ? 0.35 : 1.3}
        />
      </mesh>

      <group position={[2.8, 0, -0.5]}>
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.25, 0.96, 3.3]} />
          <meshStandardMaterial color="#d9cfc0" roughness={0.35} metalness={0.08} />
        </mesh>
        {[-0.95, 0, 0.95].map((z, i) => (
          <group key={i} position={[-0.82, 0, z]}>
            <mesh position={[0, 0.34, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.68, 12]} />
              <meshStandardMaterial color="#b59457" metalness={0.8} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <cylinderGeometry args={[0.22, 0.2, 0.08, 16]} />
              <meshStandardMaterial color="#e6dfd3" roughness={0.8} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 2.35, 0]}>
          <boxGeometry args={[0.1, 0.08, 2.4]} />
          <meshStandardMaterial
            color="#e4c992"
            emissive="#ffd28a"
            emissiveIntensity={lighting === "day" ? 0.5 : 2.1}
            metalness={0.7}
            roughness={0.2}
          />
        </mesh>
      </group>

      <group position={[-2.1, 0, -0.3]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
          <planeGeometry args={[4.6, 3.8]} />
          <meshStandardMaterial color="#c9c0b1" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.32, 1.35]} castShadow>
          <boxGeometry args={[3.4, 0.44, 1.0]} />
          <meshStandardMaterial color="#ece7de" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.65, 1.72]} castShadow>
          <boxGeometry args={[3.4, 0.52, 0.28]} />
          <meshStandardMaterial color="#ece7de" roughness={0.9} />
        </mesh>
        <mesh position={[-1.25, 0.32, 0.2]} castShadow>
          <boxGeometry args={[0.95, 0.44, 2.2]} />
          <meshStandardMaterial color="#ece7de" roughness={0.9} />
        </mesh>
        <mesh position={[0.15, 0.24, -0.05]} castShadow>
          <boxGeometry args={[1.5, 0.36, 0.95]} />
          <meshStandardMaterial color="#d4c7b4" roughness={0.4} />
        </mesh>
        <mesh position={[0.15, 0.52, -0.05]}>
          <torusGeometry args={[0.14, 0.04, 14, 28]} />
          <meshStandardMaterial color="#c9a86a" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {[-5.4, -2.7, 0, 2.7, 5.4].map((x, idx) => (
        <mesh key={`mullion-f-${idx}`} position={[x, 1.8, -4.45]}>
          <boxGeometry args={[0.1, 3.6, 0.14]} />
          <meshStandardMaterial color="#2a241d" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
      {[-4.4, -1.5, 1.5, 4.4].map((z, idx) => (
        <mesh key={`mullion-l-${idx}`} position={[-5.45, 1.8, z]}>
          <boxGeometry args={[0.14, 3.6, 0.1]} />
          <meshStandardMaterial color="#2a241d" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      <pointLight position={[2.8, 2.2, -0.5]} intensity={warmLamp} distance={10} color="#ffd89c" />
      <pointLight position={[-2.0, 2.9, 0.5]} intensity={warmLamp * 0.9} distance={11} color="#ffdfad" />
    </group>
  );
}

function PrimaryBedroomRoom({ lighting }: { lighting: LightingMode }) {
  const lampPower = lighting === "day" ? 1.2 : lighting === "sunset" ? 2.6 : 4.0;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[9.5, 8.5]} />
        <meshStandardMaterial color="#7e654b" roughness={0.58} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.4, 0]}>
        <planeGeometry args={[9.5, 8.5]} />
        <meshStandardMaterial color="#e7e2d9" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.7, 4.2]}>
        <boxGeometry args={[9.5, 3.4, 0.2]} />
        <meshStandardMaterial color="#3c2f24" roughness={0.65} />
      </mesh>
      {Array.from({ length: 18 }).map((_, idx) => (
        <mesh key={idx} position={[-3.4 + idx * 0.4, 1.7, 4.07]}>
          <boxGeometry args={[0.12, 3.3, 0.06]} />
          <meshStandardMaterial color="#594533" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[4.7, 1.7, 0]}>
        <boxGeometry args={[0.2, 3.4, 8.5]} />
        <meshStandardMaterial color="#272420" roughness={0.75} />
      </mesh>

      <group position={[0, 0, 2.3]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -0.3]}>
          <planeGeometry args={[4.4, 3.8]} />
          <meshStandardMaterial color="#cdc4b6" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[2.4, 0.38, 2.5]} />
          <meshStandardMaterial color="#4b3e32" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.56, -0.05]}>
          <boxGeometry args={[2.22, 0.34, 2.32]} />
          <meshStandardMaterial color="#f2eee7" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.74, -0.68]}>
          <boxGeometry args={[2.26, 0.06, 0.85]} />
          <meshStandardMaterial color="#b99c6b" roughness={0.85} />
        </mesh>
        <mesh position={[-0.55, 0.84, 0.88]}>
          <boxGeometry args={[0.85, 0.26, 0.42]} />
          <meshStandardMaterial color="#ebe5db" roughness={0.9} />
        </mesh>
        <mesh position={[0.55, 0.84, 0.88]}>
          <boxGeometry args={[0.85, 0.26, 0.42]} />
          <meshStandardMaterial color="#ebe5db" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.95, 1.32]}>
          <boxGeometry args={[3.4, 1.4, 0.16]} />
          <meshStandardMaterial color="#d8cfc1" roughness={0.85} />
        </mesh>

        {[-1.75, 1.75].map((x, idx) => (
          <group key={idx} position={[x, 0, 0.92]}>
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.68, 0.22, 0.52]} />
              <meshStandardMaterial color="#3b3026" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.74, 0]}>
              <cylinderGeometry args={[0.12, 0.16, 0.42, 16]} />
              <meshStandardMaterial
                color="#fff1d6"
                emissive="#ffca7a"
                emissiveIntensity={lighting === "day" ? 0.4 : 2.0}
              />
            </mesh>
          </group>
        ))}
      </group>

      <group position={[-2.6, 0, -2.1]} rotation={[0, 0.55, 0]}>
        <mesh position={[0, 0.32, 0]}>
          <boxGeometry args={[0.92, 0.36, 0.92]} />
          <meshStandardMaterial color="#ded6c8" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.65, 0.36]}>
          <boxGeometry args={[0.92, 0.56, 0.22]} />
          <meshStandardMaterial color="#ded6c8" roughness={0.88} />
        </mesh>
      </group>

      {[-4.6, -2.3, 0, 2.3, 4.6].map((x, i) => (
        <mesh key={`bm-f-${i}`} position={[x, 1.7, -4.2]}>
          <boxGeometry args={[0.1, 3.4, 0.14]} />
          <meshStandardMaterial color="#2a241d" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
      {[-4.2, -1.4, 1.4, 4.2].map((z, i) => (
        <mesh key={`bm-l-${i}`} position={[-4.7, 1.7, z]}>
          <boxGeometry args={[0.14, 3.4, 0.1]} />
          <meshStandardMaterial color="#2a241d" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      <pointLight position={[-1.75, 1.1, 3.1]} intensity={lampPower} distance={8} color="#ffd089" />
      <pointLight position={[1.75, 1.1, 3.1]} intensity={lampPower} distance={8} color="#ffd089" />
    </group>
  );
}

function SkyTerraceRoom({ lighting }: { lighting: LightingMode }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[10, 7]} />
        <meshStandardMaterial color="#b8afa0" roughness={0.65} />
      </mesh>
      <mesh position={[0, 3.3, 1.6]}>
        <boxGeometry args={[10, 0.16, 3.8]} />
        <meshStandardMaterial color="#3c3328" metalness={0.6} roughness={0.35} />
      </mesh>
      {[-4.6, -2.3, 0, 2.3, 4.6].map((x, i) => (
        <mesh key={i} position={[x, 3.25, -1.2]}>
          <boxGeometry args={[0.14, 0.12, 3.2]} />
          <meshStandardMaterial color="#b59457" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 1.65, 3.5]}>
        <boxGeometry args={[10, 3.3, 0.18]} />
        <meshStandardMaterial
          color="#2c3742"
          emissive="#ffca7a"
          emissiveIntensity={lighting === "day" ? 0.15 : 0.95}
          metalness={0.5}
          roughness={0.18}
        />
      </mesh>
      <mesh position={[0, 0.6, -3.45]}>
        <boxGeometry args={[10, 1.15, 0.04]} />
        <meshStandardMaterial color="#b7d0e4" transparent opacity={0.28} metalness={0.6} roughness={0.1} />
      </mesh>
      <mesh position={[-4.95, 0.6, 0]}>
        <boxGeometry args={[0.04, 1.15, 7]} />
        <meshStandardMaterial color="#b7d0e4" transparent opacity={0.28} metalness={0.6} roughness={0.1} />
      </mesh>
      <mesh position={[4.95, 0.6, 0]}>
        <boxGeometry args={[0.04, 1.15, 7]} />
        <meshStandardMaterial color="#b7d0e4" transparent opacity={0.28} metalness={0.6} roughness={0.1} />
      </mesh>

      <group position={[0, 0, -1.3]}>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.85, 0.78, 0.56, 24]} />
          <meshStandardMaterial color="#d4cbbd" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.58, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.08, 20]} />
          <meshStandardMaterial
            color="#ff7b29"
            emissive="#ff6a1a"
            emissiveIntensity={lighting === "day" ? 0.6 : 2.6}
          />
        </mesh>
        <pointLight
          position={[0, 0.9, 0]}
          intensity={lighting === "day" ? 1.2 : 4.5}
          distance={9}
          color="#ff9944"
        />
      </group>

      <mesh position={[-2.2, 0.34, -1.3]}>
        <boxGeometry args={[1.1, 0.48, 2.2]} />
        <meshStandardMaterial color="#e8e2d7" roughness={0.9} />
      </mesh>
      <mesh position={[2.2, 0.34, -1.3]}>
        <boxGeometry args={[1.1, 0.48, 2.2]} />
        <meshStandardMaterial color="#e8e2d7" roughness={0.9} />
      </mesh>

      {[-4.2, 4.2].map((x, idx) => (
        <group key={idx} position={[x, 0, -2.7]}>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[0.9, 0.7, 0.9]} />
            <meshStandardMaterial color="#4a4640" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.1, 0]}>
            <coneGeometry args={[0.38, 1.1, 8]} />
            <meshStandardMaterial color="#2f4a36" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function RoomTour360({
  apartment,
  lighting,
  onChangeLighting,
  onBack,
  onBookViewing,
}: RoomTour360Props) {
  const [activeRoom, setActiveRoom] = useState<RoomKey>("living");
  const currentRoom = ROOMS.find((r) => r.key === activeRoom)!;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-obsidian">
      <div className="relative h-full w-full">
        <Canvas
          camera={{ position: [0, 1.55, 0.08], fov: 68, near: 0.05, far: 120 }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        >
          <SkylineBackdrop lighting={lighting} />
          <ambientLight
            intensity={lighting === "day" ? 0.95 : lighting === "sunset" ? 0.55 : 0.3}
            color={lighting === "day" ? "#f4f7fb" : "#e3c5a8"}
          />
          <directionalLight
            position={lighting === "day" ? [-10, 12, -12] : [-14, 5, -10]}
            intensity={lighting === "day" ? 1.8 : lighting === "sunset" ? 1.9 : 0.45}
            color={lighting === "day" ? "#fff7ea" : lighting === "sunset" ? "#ff984f" : "#89a8d8"}
          />

          {activeRoom === "living" && <LivingKitchenRoom lighting={lighting} />}
          {activeRoom === "bedroom" && <PrimaryBedroomRoom lighting={lighting} />}
          {activeRoom === "terrace" && <SkyTerraceRoom lighting={lighting} />}

          <OrbitControls
            makeDefault
            target={[0, 1.52, -0.05]}
            enablePan={false}
            enableZoom={false}
            enableDamping
            dampingFactor={0.07}
            rotateSpeed={-0.55}
            minPolarAngle={Math.PI / 5}
            maxPolarAngle={(Math.PI * 4) / 5}
          />
        </Canvas>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent px-5 py-4 md:px-8">
          <div className="pointer-events-auto flex items-center gap-3">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-4 py-2 text-xs uppercase tracking-[0.18em] text-alabaster backdrop-blur-md transition hover:border-gold/60 hover:text-gold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <div className="hidden sm:block">
              <p className="text-[10px] uppercase tracking-[0.22em] text-gold">
                360° Immersive Interior Tour
                {apartment ? ` · ${apartment.unitNumber}` : ""}
              </p>
              <h2 className="font-serif text-xl text-white">
                {currentRoom.subtitle}
              </h2>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 p-1 backdrop-blur-xl">
            {ROOMS.map((room) => (
              <button
                key={room.key}
                onClick={() => setActiveRoom(room.key)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  activeRoom === room.key
                    ? "bg-gold text-obsidian shadow-gold"
                    : "text-white/75 hover:text-white"
                }`}
              >
                {room.label}
              </button>
            ))}
          </div>

          <div className="pointer-events-auto flex items-center gap-2.5">
            <div className="hidden md:flex items-center gap-1 rounded-full border border-white/15 bg-black/55 p-1 backdrop-blur-md">
              {(
                [
                  { mode: "day", icon: Sun, label: "Day" },
                  { mode: "sunset", icon: Sunset, label: "Sunset" },
                  { mode: "night", icon: Moon, label: "Night" },
                ] as const
              ).map(({ mode, icon: Icon, label }) => (
                <button
                  key={mode}
                  onClick={() => onChangeLighting(mode)}
                  title={label}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                    lighting === mode
                      ? "bg-gold text-obsidian"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>

            <button
              onClick={onBookViewing}
              className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian transition hover:bg-gold-light"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Book Viewing</span>
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-6 py-5 md:px-8">
          <div className="glass-panel pointer-events-auto rounded-xl px-4 py-3">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-gold">
              <Compass className="h-3.5 w-3.5" />
              {currentRoom.label}
            </div>
            <p className="mt-1 text-xs text-white/80">{currentRoom.specs}</p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-4 py-2 text-xs text-white/80 backdrop-blur-md">
            <Move className="h-3.5 w-3.5 text-gold" />
            Drag in any direction to look around 360°
          </div>
        </div>
      </div>
    </div>
  );
}
