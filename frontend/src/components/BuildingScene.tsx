"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  Stars,
  ContactShadows,
  Environment,
  Lightformer,
  Sky,
} from "@react-three/drei";
import * as THREE from "three";
import { LightingMode } from "@/data/residences";
import {
  createFacadeTextures,
  createStoneTextures,
  createWaterNormalTexture,
  createSkylineWindowTexture,
  FacadeTextures,
} from "./proceduralTextures";

export type InspectionMode = "standard" | "xray" | "solar";
export type CameraPreset = "overview" | "waterfront" | "skybridge" | "penthouse";

interface BuildingSceneProps {
  selectedFloor: number | null;
  hoveredFloor: number | null;
  onSelectFloor: (level: number) => void;
  onHoverFloor: (level: number | null) => void;
  lighting: LightingMode;
  inspectionMode?: InspectionMode;
  cameraPreset?: CameraPreset;
  onReady?: () => void;
}

const FLOOR_HEIGHT = 0.72;
const PODIUM_TOP_Y = 2.25;

function getFloorY(level: number) {
  return PODIUM_TOP_Y + (level - 4) * FLOOR_HEIGHT + FLOOR_HEIGHT / 2;
}

const LIGHTING_PRESETS: Record<
  LightingMode,
  {
    bg: string;
    fog: string;
    ambientIntensity: number;
    ambientColor: string;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    sunPos: [number, number, number];
    sunIntensity: number;
    sunColor: string;
    fillColor: string;
    fillIntensity: number;
    windowEmissiveIntensity: number;
    windowColor: string;
    waterColor: string;
    poolColor: string;
    showStars: boolean;
    skyTurbidity: number;
    skyRayleigh: number;
    envIntensity: number;
  }
> = {
  day: {
    bg: "#c2d6e8",
    fog: "#cde0ef",
    ambientIntensity: 0.45,
    ambientColor: "#e6f0fa",
    hemiSky: "#cfe6ff",
    hemiGround: "#8d8477",
    hemiIntensity: 0.75,
    sunPos: [24, 30, 18],
    sunIntensity: 2.8,
    sunColor: "#fff7e8",
    fillColor: "#8cb4d9",
    fillIntensity: 0.7,
    windowEmissiveIntensity: 0.14,
    windowColor: "#89a4bc",
    waterColor: "#1b4965",
    poolColor: "#257aa6",
    showStars: false,
    skyTurbidity: 3.5,
    skyRayleigh: 1.2,
    envIntensity: 1.15,
  },
  sunset: {
    bg: "#1e1622",
    fog: "#2c1e2a",
    ambientIntensity: 0.35,
    ambientColor: "#9c6d7d",
    hemiSky: "#f28b50",
    hemiGround: "#261d24",
    hemiIntensity: 0.65,
    sunPos: [-26, 7.5, 16],
    sunIntensity: 3.1,
    sunColor: "#ff8c42",
    fillColor: "#63528a",
    fillIntensity: 0.55,
    windowEmissiveIntensity: 1.25,
    windowColor: "#ffbe6b",
    waterColor: "#13293d",
    poolColor: "#1f4e6d",
    showStars: false,
    skyTurbidity: 10,
    skyRayleigh: 3.2,
    envIntensity: 0.95,
  },
  night: {
    bg: "#05070e",
    fog: "#080b14",
    ambientIntensity: 0.22,
    ambientColor: "#354566",
    hemiSky: "#2a3b61",
    hemiGround: "#141210",
    hemiIntensity: 0.45,
    sunPos: [16, 24, -18],
    sunIntensity: 0.95,
    sunColor: "#89aee3",
    fillColor: "#c9a86a",
    fillIntensity: 0.38,
    windowEmissiveIntensity: 1.75,
    windowColor: "#ffcb7d",
    waterColor: "#07131f",
    poolColor: "#0d3854",
    showStars: true,
    skyTurbidity: 1,
    skyRayleigh: 0.2,
    envIntensity: 0.65,
  },
};

const CAMERA_PRESET_VIEWS: Record<
  CameraPreset,
  { pos: [number, number, number]; look: [number, number, number] }
> = {
  overview: { pos: [17.5, 11.8, 19.5], look: [0, 5.4, 0] },
  waterfront: { pos: [11.5, 2.8, 17.5], look: [0, 6.2, -0.5] },
  skybridge: { pos: [9.2, 6.4, 10.8], look: [0.05, 5.2, 0] },
  penthouse: { pos: [-11.5, 14.2, 12.0], look: [-1.2, 9.6, -0.2] },
};

function CameraRig({
  selectedFloor,
  cameraPreset,
}: {
  selectedFloor: number | null;
  cameraPreset: CameraPreset;
}) {
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const isTransitioning = useRef(false);
  const targetPos = useRef(new THREE.Vector3(17.5, 11.8, 19.5));
  const targetLook = useRef(new THREE.Vector3(0, 5.4, 0));

  useEffect(() => {
    if (selectedFloor !== null) {
      const y = getFloorY(selectedFloor);
      targetPos.current.set(12.5, y + 2.3, 14.2);
      targetLook.current.set(0, y, 0);
      isTransitioning.current = true;
    } else {
      const view = CAMERA_PRESET_VIEWS[cameraPreset];
      targetPos.current.set(...view.pos);
      targetLook.current.set(...view.look);
      isTransitioning.current = true;
    }
  }, [selectedFloor, cameraPreset]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    if (isTransitioning.current) {
      const step = Math.min(1, delta * 3.0);
      camera.position.lerp(targetPos.current, step);
      controlsRef.current.target.lerp(targetLook.current, step);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(targetPos.current) < 0.08 &&
        controlsRef.current.target.distanceTo(targetLook.current) < 0.08
      ) {
        isTransitioning.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      minDistance={7.5}
      maxDistance={38}
      minPolarAngle={Math.PI / 10}
      maxPolarAngle={Math.PI / 2.06}
      autoRotate={selectedFloor === null && cameraPreset === "overview"}
      autoRotateSpeed={0.32}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

/**
 * Architectural olive/cypress specimen tree with multi-stem trunk & organic layered canopy
 * in a limestone planter (replaces low-poly cones).
 */
function SpecimenTree({
  position,
  scale = 1,
  lighting,
}: {
  position: [number, number, number];
  scale?: number;
  lighting: LightingMode;
}) {
  const leafToneA =
    lighting === "day" ? "#4b694f" : lighting === "sunset" ? "#354938" : "#1c2b21";
  const leafToneB =
    lighting === "day" ? "#5d7d5e" : lighting === "sunset" ? "#415442" : "#223428";

  return (
    <group position={position} scale={scale}>
      {/* Limestone planter box */}
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.2, 0.72]} />
        <meshStandardMaterial color="#b9b0a0" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.21, 0]} receiveShadow>
        <boxGeometry args={[0.62, 0.03, 0.62]} />
        <meshStandardMaterial color="#2b2119" roughness={0.95} />
      </mesh>

      {/* Multi-branch trunk */}
      <mesh position={[0, 0.48, 0]} rotation={[0.06, 0, 0.08]} castShadow>
        <cylinderGeometry args={[0.04, 0.065, 0.6, 7]} />
        <meshStandardMaterial color="#4e3d2f" roughness={0.92} />
      </mesh>
      <mesh position={[0.08, 0.68, -0.05]} rotation={[-0.25, 0, -0.32]} castShadow>
        <cylinderGeometry args={[0.022, 0.036, 0.42, 6]} />
        <meshStandardMaterial color="#4e3d2f" roughness={0.92} />
      </mesh>
      <mesh position={[-0.07, 0.66, 0.06]} rotation={[0.24, 0, 0.28]} castShadow>
        <cylinderGeometry args={[0.022, 0.034, 0.38, 6]} />
        <meshStandardMaterial color="#4e3d2f" roughness={0.92} />
      </mesh>

      {/* Layered organic canopy clusters */}
      <mesh position={[0, 1.02, 0]} scale={[1.15, 0.75, 1.05]} castShadow>
        <icosahedronGeometry args={[0.36, 1]} />
        <meshStandardMaterial color={leafToneA} roughness={0.85} />
      </mesh>
      <mesh position={[0.2, 0.92, -0.1]} scale={[0.9, 0.65, 0.9]} castShadow>
        <icosahedronGeometry args={[0.26, 1]} />
        <meshStandardMaterial color={leafToneB} roughness={0.82} />
      </mesh>
      <mesh position={[-0.18, 0.9, 0.14]} scale={[0.95, 0.68, 0.85]} castShadow>
        <icosahedronGeometry args={[0.25, 1]} />
        <meshStandardMaterial color={leafToneB} roughness={0.82} />
      </mesh>
      <mesh position={[0.02, 1.24, 0.02]} scale={[0.85, 0.6, 0.85]} castShadow>
        <icosahedronGeometry args={[0.24, 1]} />
        <meshStandardMaterial color={leafToneB} roughness={0.8} />
      </mesh>
    </group>
  );
}

interface FloorUnitProps {
  level: number;
  position: [number, number, number];
  width: number;
  depth: number;
  isSelected: boolean;
  isHovered: boolean;
  lighting: LightingMode;
  inspectionMode: InspectionMode;
  facadeTextures: FacadeTextures;
  onSelect: (level: number) => void;
  onHover: (level: number | null) => void;
}

function getSolarHeatColor(level: number): string {
  // Higher floors receive greater solar irradiance & wind exposure
  const t = Math.min(1, Math.max(0, (level - 4) / 10));
  const c = new THREE.Color().setHSL(0.62 - t * 0.56, 0.85, 0.52);
  return `#${c.getHexString()}`;
}

function TowerFloor({
  level,
  position,
  width,
  depth,
  isSelected,
  isHovered,
  lighting,
  inspectionMode,
  facadeTextures,
  onSelect,
  onHover,
}: FloorUnitProps) {
  const preset = LIGHTING_PRESETS[lighting];
  const glowRef = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame(({ clock }) => {
    if (glowRef.current && isSelected && inspectionMode === "standard") {
      const pulse = 0.88 + Math.sin(clock.getElapsedTime() * 3.0) * 0.2;
      glowRef.current.emissiveIntensity = 1.45 * pulse;
    }
  });

  const isXray = inspectionMode === "xray";
  const isSolar = inspectionMode === "solar";

  const slabColor = isSelected
    ? "#e4c992"
    : isHovered
    ? "#d5ba82"
    : lighting === "day"
    ? "#dbd3c5"
    : lighting === "sunset"
    ? "#a69a8a"
    : "#686259";

  const solarColor = useMemo(() => getSolarHeatColor(level), [level]);

  const floorWarmthFactor = 0.72 + ((level * 37) % 10) * 0.045;
  const emissiveIntensity = isXray
    ? 0.08
    : isSolar
    ? 0.85
    : isSelected
    ? 1.4
    : isHovered
    ? 0.95
    : preset.windowEmissiveIntensity * floorWarmthFactor;

  const balconyW = width + 0.36;
  const balconyD = depth + 0.36;
  const glassW = width - 0.12;
  const glassD = depth - 0.12;

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(level);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
        onHover(level);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "auto";
        onHover(null);
      }}
    >
      {/* Post-tensioned cantilevered floor slab */}
      <mesh position={[0, -FLOOR_HEIGHT / 2 + 0.055, 0]} castShadow receiveShadow>
        <boxGeometry args={[balconyW, 0.11, balconyD]} />
        <meshStandardMaterial
          color={slabColor}
          metalness={isSelected ? 0.55 : 0.2}
          roughness={isSelected ? 0.25 : 0.48}
          emissive={isSelected ? "#c9a86a" : "#000000"}
          emissiveIntensity={isSelected ? 0.45 : 0}
          transparent={isXray}
          opacity={isXray ? 0.42 : 1}
        />
      </mesh>

      {/* Recessed warm soffit cove strip under slab edge (visible at sunset/night) */}
      {lighting !== "day" && !isXray && !isSolar && (
        <mesh position={[0, -FLOOR_HEIGHT / 2 - 0.005, 0]}>
          <boxGeometry args={[balconyW - 0.14, 0.015, balconyD - 0.14]} />
          <meshBasicMaterial
            color={isSelected ? "#ffe099" : "#ffbe6b"}
            transparent
            opacity={lighting === "night" ? 0.48 : 0.26}
          />
        </mesh>
      )}

      {/* Curtain-wall glass volume with procedural interior bays & mullions */}
      <mesh castShadow={!isXray} receiveShadow>
        <boxGeometry args={[glassW, FLOOR_HEIGHT - 0.11, glassD]} />
        <meshPhysicalMaterial
          ref={glowRef}
          map={isSolar || isXray ? null : facadeTextures.map}
          emissiveMap={isSolar || isXray ? null : facadeTextures.emissiveMap}
          roughnessMap={isSolar || isXray ? null : facadeTextures.roughnessMap}
          color={
            isSolar
              ? solarColor
              : isXray
              ? "#6ea8d6"
              : isSelected
              ? "#ffe6b3"
              : lighting === "day"
              ? "#a9c3d9"
              : "#7a90a6"
          }
          metalness={isSolar ? 0.2 : 0.18}
          roughness={isSolar ? 0.35 : 0.08}
          reflectivity={0.95}
          clearcoat={isSolar ? 0.2 : 1.0}
          clearcoatRoughness={0.06}
          ior={1.52}
          emissive={
            isSolar
              ? solarColor
              : isSelected
              ? "#f0b84c"
              : isHovered
              ? "#c9a86a"
              : preset.windowColor
          }
          emissiveIntensity={emissiveIntensity}
          transparent={isXray}
          opacity={isXray ? 0.18 : 1}
          depthWrite={!isXray}
        />
      </mesh>

      {/* Hidden internal structural columns (revealed in X-Ray mode) */}
      {isXray && (
        <group>
          {[
            [-glassW * 0.38, -glassD * 0.38],
            [glassW * 0.38, -glassD * 0.38],
            [-glassW * 0.38, glassD * 0.38],
            [glassW * 0.38, glassD * 0.38],
            [0, -glassD * 0.38],
            [0, glassD * 0.38],
          ].map(([cx, cz], idx) => (
            <mesh key={idx} position={[cx, 0, cz]}>
              <boxGeometry args={[0.14, FLOOR_HEIGHT, 0.14]} />
              <meshStandardMaterial color="#e4c992" metalness={0.6} roughness={0.3} />
            </mesh>
          ))}
        </group>
      )}

      {/* Corner vertical brushed-bronze architectural fins */}
      {[
        [-width / 2 + 0.03, depth / 2 - 0.03],
        [width / 2 - 0.03, depth / 2 - 0.03],
        [-width / 2 + 0.03, -depth / 2 + 0.03],
        [width / 2 - 0.03, -depth / 2 + 0.03],
      ].map(([fx, fz], idx) => (
        <mesh key={`fin-${idx}`} position={[fx, 0, fz]} castShadow>
          <boxGeometry args={[0.09, FLOOR_HEIGHT - 0.04, 0.09]} />
          <meshStandardMaterial
            color={isSelected ? "#f5db9f" : "#8b734b"}
            metalness={0.85}
            roughness={0.24}
          />
        </mesh>
      ))}

      {/* Wrap-around tempered glass balcony balustrades (all 4 sides) */}
      {!isXray && (
        <group position={[0, -FLOOR_HEIGHT / 2 + 0.21, 0]}>
          {/* Front & Back glass rails */}
          {[balconyD / 2 - 0.015, -balconyD / 2 + 0.015].map((zPos, i) => (
            <group key={`fb-${i}`} position={[0, 0, zPos]}>
              <mesh>
                <boxGeometry args={[balconyW - 0.04, 0.19, 0.022]} />
                <meshPhysicalMaterial
                  color={isSelected ? "#ffe1a1" : "#a8c5db"}
                  transparent
                  opacity={isSelected ? 0.68 : 0.32}
                  roughness={0.05}
                  metalness={0.1}
                  reflectivity={0.9}
                />
              </mesh>
              <mesh position={[0, 0.1, 0]}>
                <boxGeometry args={[balconyW - 0.02, 0.022, 0.035]} />
                <meshStandardMaterial color="#9c8257" metalness={0.85} roughness={0.25} />
              </mesh>
            </group>
          ))}
          {/* Left & Right glass rails */}
          {[-balconyW / 2 + 0.015, balconyW / 2 - 0.015].map((xPos, i) => (
            <group key={`lr-${i}`} position={[xPos, 0, 0]}>
              <mesh>
                <boxGeometry args={[0.022, 0.19, balconyD - 0.04]} />
                <meshPhysicalMaterial
                  color={isSelected ? "#ffe1a1" : "#a8c5db"}
                  transparent
                  opacity={isSelected ? 0.68 : 0.32}
                  roughness={0.05}
                  metalness={0.1}
                  reflectivity={0.9}
                />
              </mesh>
              <mesh position={[0, 0.1, 0]}>
                <boxGeometry args={[0.035, 0.022, balconyD - 0.02]} />
                <meshStandardMaterial color="#9c8257" metalness={0.85} roughness={0.25} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Selected floor subtle architectural highlight frame */}
      {isSelected && (
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[balconyW + 0.08, FLOOR_HEIGHT - 0.02, balconyD + 0.08]} />
          <meshBasicMaterial
            color="#f0cb82"
            wireframe
            transparent
            opacity={0.42}
          />
        </mesh>
      )}
    </group>
  );
}

/**
 * Animated waterfront harbor/bay & reflecting infinity pool.
 */
function WaterfrontEnvironment({
  lighting,
  stoneTextures,
}: {
  lighting: LightingMode;
  stoneTextures: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
}) {
  const waterNormal = useMemo(() => createWaterNormalTexture(), []);
  const preset = LIGHTING_PRESETS[lighting];

  useFrame((_, delta) => {
    waterNormal.offset.x = (waterNormal.offset.x + delta * 0.025) % 1;
    waterNormal.offset.y = (waterNormal.offset.y + delta * 0.018) % 1;
  });

  return (
    <group>
      {/* Expansive Waterfront Harbor / Bay */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial
          color={preset.waterColor}
          normalMap={waterNormal}
          normalScale={new THREE.Vector2(0.45, 0.45)}
          metalness={0.88}
          roughness={0.14}
          envMapIntensity={1.35}
        />
      </mesh>

      {/* Peninsula Stone Seawall Base */}
      <mesh position={[0, -0.05, 0.4]} receiveShadow castShadow>
        <boxGeometry args={[20.5, 0.32, 16.5]} />
        <meshStandardMaterial
          map={stoneTextures.map}
          bumpMap={stoneTextures.bumpMap}
          bumpScale={0.02}
          color={lighting === "day" ? "#c9c1b2" : lighting === "sunset" ? "#84786b" : "#3a3632"}
          roughness={0.78}
        />
      </mesh>

      {/* Timber Waterfront Boardwalk & Pier */}
      <mesh position={[0, 0.13, 8.9]} receiveShadow castShadow>
        <boxGeometry args={[9.2, 0.08, 3.2]} />
        <meshStandardMaterial
          color={lighting === "day" ? "#7a5b41" : lighting === "sunset" ? "#543e2c" : "#2e231a"}
          roughness={0.82}
        />
      </mesh>

      {/* Warm Waterfront Bollard Lights along promenade */}
      {[-7.5, -4.5, 4.5, 7.5].map((x, idx) => (
        <group key={`bollard-${idx}`} position={[x, 0.25, 8.2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.06, 0.07, 0.45, 8]} />
            <meshStandardMaterial color="#302e2c" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.08, 8]} />
            <meshBasicMaterial color={lighting === "day" ? "#fff3d6" : "#ffca7a"} />
          </mesh>
        </group>
      ))}

      {/* Podium Infinity Reflecting Pool */}
      <group position={[0, 0.12, 5.4]}>
        <mesh receiveShadow position={[0, 0.04, 0]}>
          <boxGeometry args={[9.0, 0.16, 3.6]} />
          <meshStandardMaterial
            map={stoneTextures.map}
            color={lighting === "day" ? "#c2b9a8" : "#6b6257"}
            roughness={0.55}
          />
        </mesh>
        <mesh position={[0, 0.13, 0]} receiveShadow>
          <boxGeometry args={[8.5, 0.04, 3.1]} />
          <meshStandardMaterial
            color={preset.poolColor}
            normalMap={waterNormal}
            normalScale={new THREE.Vector2(0.28, 0.28)}
            metalness={0.9}
            roughness={0.07}
            emissive={lighting === "night" ? "#0f3a5c" : "#000000"}
            emissiveIntensity={lighting === "night" ? 0.65 : 0}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Layered waterfront city skyline with procedural lit window grids.
 */
function ContextSkyline({ lighting }: { lighting: LightingMode }) {
  const skylineTex = useMemo(() => createSkylineWindowTexture(), []);

  const blocks = useMemo(
    () => [
      { pos: [-22, 4.2, -18] as [number, number, number], size: [4.2, 8.4, 4.0] as [number, number, number] },
      { pos: [-15, 6.0, -22] as [number, number, number], size: [3.6, 12.0, 3.6] as [number, number, number] },
      { pos: [-7, 4.8, -24] as [number, number, number], size: [4.4, 9.6, 3.8] as [number, number, number] },
      { pos: [3, 5.8, -25] as [number, number, number], size: [4.8, 11.6, 3.8] as [number, number, number] },
      { pos: [14, 6.4, -21] as [number, number, number], size: [3.8, 12.8, 3.6] as [number, number, number] },
      { pos: [23, 4.2, -16] as [number, number, number], size: [4.0, 8.4, 3.8] as [number, number, number] },
      { pos: [27, 3.2, -5] as [number, number, number], size: [3.6, 6.4, 4.2] as [number, number, number] },
      { pos: [-26, 3.5, -6] as [number, number, number], size: [3.8, 7.0, 4.4] as [number, number, number] },
    ],
    []
  );

  const baseColor =
    lighting === "day" ? "#8fa2b5" : lighting === "sunset" ? "#241d29" : "#0b0f1a";

  return (
    <group>
      {blocks.map((b, i) => (
        <group key={i} position={b.pos}>
          <mesh>
            <boxGeometry args={b.size} />
            <meshStandardMaterial
              color={baseColor}
              emissiveMap={lighting === "day" ? null : skylineTex}
              emissive={lighting === "day" ? "#000000" : "#ffd38a"}
              emissiveIntensity={lighting === "night" ? 0.75 : lighting === "sunset" ? 0.35 : 0}
              roughness={0.75}
              metalness={0.25}
              transparent
              opacity={0.82}
            />
          </mesh>
          {/* Setback mechanical crown */}
          <mesh position={[0, b.size[1] / 2 + 0.35, 0]}>
            <boxGeometry args={[b.size[0] * 0.68, 0.7, b.size[2] * 0.68]} />
            <meshStandardMaterial color={baseColor} roughness={0.8} transparent opacity={0.82} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Animated 3D aerodynamic wind-flow streamlines for Solar & Wind evaluation mode.
 */
function WindFlowStreamlines() {
  const groupRef = useRef<THREE.Group>(null);
  const curves = useMemo(() => {
    const heights = [3.5, 5.8, 8.2, 10.6];
    return heights.map((y, idx) => {
      const zOff = (idx - 1.5) * 2.2;
      return new THREE.CatmullRomCurve3([
        new THREE.Vector3(-14, y, 6 + zOff),
        new THREE.Vector3(-6, y + 0.3, 3.2 + zOff * 0.6),
        new THREE.Vector3(0, y + 0.5, 0.8 + zOff * 0.4),
        new THREE.Vector3(6, y + 0.3, -2.0 + zOff * 0.5),
        new THREE.Vector3(14, y, -5 + zOff),
      ]);
    });
  }, []);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.4) * 0.12;
    }
  });

  return (
    <group ref={groupRef}>
      {curves.map((curve, idx) => (
        <mesh key={idx}>
          <tubeGeometry args={[curve, 48, 0.045, 8, false]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.65} />
        </mesh>
      ))}
    </group>
  );
}

function AureliaArchitecture({
  selectedFloor,
  hoveredFloor,
  onSelectFloor,
  onHoverFloor,
  lighting,
  inspectionMode,
}: Omit<BuildingSceneProps, "onReady" | "cameraPreset"> & {
  inspectionMode: InspectionMode;
}) {
  const northLevels = useMemo(() => Array.from({ length: 11 }, (_, i) => i + 4), []);
  const southLevels = useMemo(() => Array.from({ length: 9 }, (_, i) => i + 4), []);

  const facadeVariants = useMemo(
    () => [createFacadeTextures(1), createFacadeTextures(2), createFacadeTextures(3)],
    []
  );
  const stoneTextures = useMemo(() => createStoneTextures(), []);

  const isXray = inspectionMode === "xray";
  const isSolar = inspectionMode === "solar";

  const podiumColor =
    lighting === "day" ? "#d4cbbd" : lighting === "sunset" ? "#8c7f72" : "#3d3934";

  return (
    <group>
      <WaterfrontEnvironment lighting={lighting} stoneTextures={stoneTextures} />

      {/* Main Podium Plaza Terrace */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[16.4, 0.72, 11.4]} />
        <meshStandardMaterial
          map={stoneTextures.map}
          bumpMap={stoneTextures.bumpMap}
          bumpScale={0.015}
          color={podiumColor}
          roughness={0.62}
        />
      </mesh>

      {/* Double-Height Podium Atrium */}
      <mesh position={[0, 1.5, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[13.2, 1.48, 7.8]} />
        <meshStandardMaterial
          map={stoneTextures.map}
          color={podiumColor}
          roughness={0.55}
          transparent={isXray}
          opacity={isXray ? 0.35 : 1}
        />
      </mesh>

      {/* Glazed Lobby Curtain Wall & Warm Interior Glow */}
      <mesh position={[0, 1.45, 3.62]}>
        <boxGeometry args={[10.8, 1.25, 0.08]} />
        <meshPhysicalMaterial
          color="#46596b"
          emissive="#ffca7a"
          emissiveIntensity={lighting === "day" ? 0.25 : lighting === "sunset" ? 1.15 : 1.75}
          metalness={0.2}
          roughness={0.08}
          clearcoat={1}
          reflectivity={0.95}
          transparent={isXray}
          opacity={isXray ? 0.25 : 1}
        />
      </mesh>

      {/* Cantilevered Porte-Cochère Entrance Canopy */}
      <group position={[0, 2.02, 4.35]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.1, 1.8]} />
          <meshStandardMaterial color="#9c8257" metalness={0.82} roughness={0.26} />
        </mesh>
        {[-3.1, 3.1].map((px, idx) => (
          <mesh key={idx} position={[px, -0.62, 0.65]} castShadow>
            <cylinderGeometry args={[0.09, 0.1, 1.24, 12]} />
            <meshStandardMaterial color="#8b734b" metalness={0.85} roughness={0.25} />
          </mesh>
        ))}
      </group>

      {/* Architectural Specimen Trees on Podium & Promenade */}
      <SpecimenTree position={[-6.7, 0.81, 4.1]} scale={1.15} lighting={lighting} />
      <SpecimenTree position={[-5.2, 0.81, 4.7]} scale={0.9} lighting={lighting} />
      <SpecimenTree position={[6.6, 0.81, 4.0]} scale={1.12} lighting={lighting} />
      <SpecimenTree position={[5.2, 0.81, 4.7]} scale={0.88} lighting={lighting} />
      <SpecimenTree position={[-6.8, 0.81, -3.7]} scale={1.25} lighting={lighting} />
      <SpecimenTree position={[6.7, 0.81, -3.6]} scale={1.2} lighting={lighting} />

      {/* NORTH TOWER (Levels 4–14) */}
      <group position={[-2.95, 0, -0.5]}>
        {northLevels.map((level) => {
          const isPenthouse = level >= 13;
          return (
            <TowerFloor
              key={`north-${level}`}
              level={level}
              position={[0, getFloorY(level), 0]}
              width={isPenthouse ? 3.85 : 4.25}
              depth={isPenthouse ? 3.55 : 3.95}
              isSelected={selectedFloor === level}
              isHovered={hoveredFloor === level}
              lighting={lighting}
              inspectionMode={inspectionMode}
              facadeTextures={facadeVariants[level % 3]}
              onSelect={onSelectFloor}
              onHover={onHoverFloor}
            />
          );
        })}

        {/* Hidden Structural Shear-Wall Core (X-Ray mode) */}
        {isXray && (
          <mesh position={[0, PODIUM_TOP_Y + 3.9, 0]}>
            <boxGeometry args={[1.45, 8.2, 1.35]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#d97706"
              emissiveIntensity={0.35}
              roughness={0.4}
            />
          </mesh>
        )}

        {/* North Tower Penthouse Crown, Sky-Pool & Pergola */}
        <group position={[0, getFloorY(14) + FLOOR_HEIGHT / 2 + 0.14, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.25, 0.16, 3.95]} />
            <meshStandardMaterial color="#b39256" metalness={0.78} roughness={0.28} />
          </mesh>
          {/* Rooftop Infinity Sky-Pool */}
          <mesh position={[0, 0.1, 0.25]}>
            <boxGeometry args={[2.8, 0.06, 1.5]} />
            <meshStandardMaterial
              color="#229ed9"
              emissive="#0ea5e9"
              emissiveIntensity={lighting === "night" ? 1.15 : 0.25}
              roughness={0.08}
              metalness={0.7}
            />
          </mesh>
          {/* Louvered Bronze Pergola */}
          <mesh position={[0, 0.62, -0.55]} castShadow>
            <boxGeometry args={[3.95, 0.08, 2.1]} />
            <meshStandardMaterial color="#a6874e" metalness={0.82} roughness={0.26} />
          </mesh>
          {[-1.5, -0.75, 0, 0.75, 1.5].map((lx, i) => (
            <mesh key={`louver-${i}`} position={[lx, 0.36, -0.55]} castShadow>
              <boxGeometry args={[0.07, 0.52, 0.07]} />
              <meshStandardMaterial color="#8b734b" metalness={0.85} roughness={0.25} />
            </mesh>
          ))}
        </group>
      </group>

      {/* SOUTH TOWER (Levels 4–12) */}
      <group position={[3.05, 0, 0.45]}>
        {southLevels.map((level) => (
          <TowerFloor
            key={`south-${level}`}
            level={level}
            position={[0, getFloorY(level), 0]}
            width={4.05}
            depth={3.75}
            isSelected={selectedFloor === level}
            isHovered={hoveredFloor === level}
            lighting={lighting}
            inspectionMode={inspectionMode}
            facadeTextures={facadeVariants[(level + 1) % 3]}
            onSelect={onSelectFloor}
            onHover={onHoverFloor}
          />
        ))}

        {/* Hidden Structural Shear-Wall Core (X-Ray mode) */}
        {isXray && (
          <mesh position={[0, PODIUM_TOP_Y + 3.2, 0]}>
            <boxGeometry args={[1.35, 6.7, 1.25]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#d97706"
              emissiveIntensity={0.35}
              roughness={0.4}
            />
          </mesh>
        )}

        {/* South Tower Landscaped Sky Garden */}
        <group position={[0, getFloorY(12) + FLOOR_HEIGHT / 2 + 0.12, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.35, 0.16, 4.05]} />
            <meshStandardMaterial color="#b39256" metalness={0.72} roughness={0.3} />
          </mesh>
          <SpecimenTree position={[-1.2, 0.08, -0.8]} scale={0.7} lighting={lighting} />
          <SpecimenTree position={[1.1, 0.08, 0.9]} scale={0.65} lighting={lighting} />
        </group>
      </group>

      {/* LEVEL 8 SKYBRIDGE WITH STRUCTURAL TRUSS */}
      <group
        position={[0.05, getFloorY(8), -0.02]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectFloor(8);
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.15, 0.56, 1.85]} />
          <meshPhysicalMaterial
            map={isXray ? null : facadeVariants[1].map}
            emissiveMap={isXray ? null : facadeVariants[1].emissiveMap}
            color={selectedFloor === 8 ? "#ffd98a" : "#7b93ab"}
            emissive={selectedFloor === 8 ? "#f0b84c" : "#ffca7a"}
            emissiveIntensity={
              isXray ? 0.1 : selectedFloor === 8 ? 1.3 : lighting === "night" ? 1.25 : 0.3
            }
            metalness={0.2}
            roughness={0.08}
            clearcoat={1}
            transparent={isXray}
            opacity={isXray ? 0.25 : 1}
          />
        </mesh>
        {/* Bottom & Top structural bronze chords */}
        <mesh position={[0, -0.32, 0]} castShadow>
          <boxGeometry args={[2.35, 0.11, 2.05]} />
          <meshStandardMaterial color="#b39256" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0.32, 0]} castShadow>
          <boxGeometry args={[2.35, 0.1, 2.05]} />
          <meshStandardMaterial color="#b39256" metalness={0.82} roughness={0.24} />
        </mesh>
        {/* Structural diagonal truss members */}
        {[-0.65, 0.65].map((x, idx) => (
          <mesh
            key={`truss-${idx}`}
            position={[x, 0, 0.96]}
            rotation={[0, 0, idx === 0 ? 0.55 : -0.55]}
          >
            <boxGeometry args={[0.06, 0.68, 0.06]} />
            <meshStandardMaterial color={isXray ? "#f59e0b" : "#8b734b"} metalness={0.85} roughness={0.25} />
          </mesh>
        ))}
      </group>

      {isSolar && <WindFlowStreamlines />}

      {/* Warm Architectural Uplights at Sunset & Night */}
      {lighting !== "day" && (
        <>
          <pointLight
            position={[0, 2.6, 5.2]}
            intensity={lighting === "night" ? 10 : 5}
            distance={16}
            color="#ffba66"
          />
          <pointLight
            position={[-2.95, 11.4, 0]}
            intensity={lighting === "night" ? 7 : 3.5}
            distance={14}
            color="#ffd180"
          />
          <pointLight
            position={[3.05, 9.8, 0.6]}
            intensity={lighting === "night" ? 7 : 3.5}
            distance={14}
            color="#ffd180"
          />
        </>
      )}

      <ContextSkyline lighting={lighting} />
    </group>
  );
}

export default function BuildingScene({
  selectedFloor,
  hoveredFloor,
  onSelectFloor,
  onHoverFloor,
  lighting,
  inspectionMode = "standard",
  cameraPreset = "overview",
  onReady,
}: BuildingSceneProps) {
  const preset = LIGHTING_PRESETS[lighting];
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const t = setTimeout(() => {
      onReady?.();
    }, 550);
    return () => clearTimeout(t);
  }, [onReady]);

  if (!mounted) return null;

  return (
    <div className="relative h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [17.5, 11.8, 19.5], fov: 37, near: 0.1, far: 200 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <color attach="background" args={[preset.bg]} />
        <fog attach="fog" args={[preset.fog, 32, 96]} />

        {/* Atmospheric Sky in Day & Sunset */}
        {lighting !== "night" && (
          <Sky
            distance={450000}
            sunPosition={preset.sunPos}
            turbidity={preset.skyTurbidity}
            rayleigh={preset.skyRayleigh}
            mieCoefficient={0.005}
            mieDirectionalG={0.82}
          />
        )}

        {/* Procedural Studio/Architectural IBL Environment for Realistic Glass & Metal Reflections */}
        <Environment resolution={256} frames={1} environmentIntensity={preset.envIntensity}>
          <Lightformer
            form="rect"
            intensity={lighting === "day" ? 2.4 : lighting === "sunset" ? 1.8 : 0.7}
            color={lighting === "sunset" ? "#ff9e64" : "#d8ecff"}
            scale={[40, 18, 1]}
            position={[0, 18, -15]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="circle"
            intensity={lighting === "day" ? 3.5 : lighting === "sunset" ? 4.2 : 1.0}
            color={preset.sunColor}
            scale={8}
            position={preset.sunPos}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={lighting === "night" ? 1.4 : 0.9}
            color={lighting === "day" ? "#5c88a8" : "#ffba75"}
            scale={[50, 10, 1]}
            position={[0, -6, 12]}
            target={[0, 4, 0]}
          />
        </Environment>

        <ambientLight intensity={preset.ambientIntensity} color={preset.ambientColor} />
        <hemisphereLight
          args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]}
        />
        <directionalLight
          position={preset.sunPos}
          intensity={preset.sunIntensity}
          color={preset.sunColor}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
          shadow-camera-left={-22}
          shadow-camera-right={22}
          shadow-camera-top={22}
          shadow-camera-bottom={-22}
        />
        <directionalLight
          position={[-16, 12, -16]}
          intensity={preset.fillIntensity}
          color={preset.fillColor}
        />

        {preset.showStars && (
          <Stars radius={65} depth={30} count={1600} factor={2.5} saturation={0} fade speed={0.35} />
        )}

        <AureliaArchitecture
          selectedFloor={selectedFloor}
          hoveredFloor={hoveredFloor}
          onSelectFloor={onSelectFloor}
          onHoverFloor={onHoverFloor}
          lighting={lighting}
          inspectionMode={inspectionMode}
        />

        <ContactShadows
          position={[0, 0.04, 0]}
          opacity={lighting === "day" ? 0.35 : 0.5}
          scale={32}
          blur={2.0}
          far={12}
        />

        <CameraRig selectedFloor={selectedFloor} cameraPreset={cameraPreset} />
      </Canvas>
    </div>
  );
}
