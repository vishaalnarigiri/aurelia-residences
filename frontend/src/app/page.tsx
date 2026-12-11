"use client";

import React, { useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  Sun,
  Sunset,
  Moon,
  Layers,
  ArrowUpRight,
  RotateCcw,
  Eye,
  Calendar,
  Move,
  Box,
  Wind,
  Camera,
} from "lucide-react";
import type {
  InspectionMode,
  CameraPreset,
} from "@/components/BuildingScene";
import {
  Apartment,
  FLOORS,
  getFloorByLevel,
  LightingMode,
  PROJECT_INFO,
  ViewStage,
} from "@/data/residences";
import FloorViewModal from "@/components/FloorViewModal";
import ApartmentPlanModal from "@/components/ApartmentPlanModal";
import ContactModal from "@/components/ContactModal";
import AboutModal from "@/components/AboutModal";

const BuildingScene = dynamic(() => import("@/components/BuildingScene"), {
  ssr: false,
});

const RoomTour360 = dynamic(() => import("@/components/RoomTour360"), {
  ssr: false,
});

export default function HomePage() {
  const [sceneReady, setSceneReady] = useState(false);
  const [lighting, setLighting] = useState<LightingMode>("sunset");
  const [inspectionMode, setInspectionMode] = useState<InspectionMode>("standard");
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("overview");
  const [stage, setStage] = useState<ViewStage>("hero");

  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [hoveredFloor, setHoveredFloor] = useState<number | null>(null);
  const [selectedApartment, setSelectedApartment] = useState<Apartment | null>(
    null
  );

  const [contactOpen, setContactOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [bookingApartment, setBookingApartment] = useState<Apartment | null>(
    null
  );

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const activeFloorData = useMemo(
    () => (selectedFloor !== null ? getFloorByLevel(selectedFloor) : null),
    [selectedFloor]
  );

  const floorsDescending = useMemo(() => [...FLOORS].reverse(), []);

  function openBooking(apt: Apartment | null = null) {
    setBookingApartment(apt);
    setContactOpen(true);
  }

  function handleSelectFloor(level: number) {
    setSelectedFloor(level);
  }

  function handleOpenFloorView() {
    if (selectedFloor === null) {
      setSelectedFloor(10);
    }
    setStage("floor");
  }

  function handleSelectApartment(apt: Apartment) {
    setSelectedApartment(apt);
    setStage("plan");
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-obsidian select-none">
      <div
        className={`pointer-events-none fixed inset-0 z-[60] flex flex-col items-center justify-center bg-obsidian transition-opacity duration-700 ${
          sceneReady ? "opacity-0" : "opacity-100"
        }`}
      >
        <p className="text-[11px] uppercase tracking-[0.35em] text-gold">
          Atelier Varenne Presents
        </p>
        <h1 className="mt-3 font-serif text-4xl md:text-5xl font-medium tracking-wide text-white">
          {PROJECT_INFO.name}
        </h1>
        <div className="mt-6 h-[1px] w-40 overflow-hidden bg-white/15">
          <div className="h-full w-1/2 animate-pulse-slow bg-gold" />
        </div>
        <p className="mt-3 text-xs tracking-[0.2em] uppercase text-white/45">
          Initializing 3D Architectural Scene
        </p>
      </div>

      <div className="absolute inset-0 z-0">
        <BuildingScene
          selectedFloor={selectedFloor}
          hoveredFloor={hoveredFloor}
          onSelectFloor={handleSelectFloor}
          onHoverFloor={setHoveredFloor}
          lighting={lighting}
          inspectionMode={inspectionMode}
          cameraPreset={cameraPreset}
          onReady={handleSceneReady}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-36 bg-gradient-to-b from-black/75 via-black/30 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-52 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-4 md:px-10 md:py-5">
        <button
          onClick={() => {
            setStage("hero");
            setSelectedFloor(null);
          }}
          className="text-left group"
        >
          <span className="block font-serif text-xl md:text-2xl font-semibold tracking-[0.14em] text-white transition group-hover:text-gold-light">
            AURELIA
          </span>
          <span className="block text-[9px] uppercase tracking-[0.34em] text-gold">
            Residences
          </span>
        </button>

        <nav className="flex items-center gap-2 sm:gap-4 md:gap-6">
          <button
            onClick={() => setAboutOpen(true)}
            className="text-xs uppercase tracking-[0.18em] text-white/85 transition hover:text-gold"
          >
            About
          </button>

          <button
            onClick={() => openBooking(null)}
            className="text-xs uppercase tracking-[0.18em] text-white/85 transition hover:text-gold"
          >
            Contact
          </button>

          <button
            onClick={() => setStage("tour")}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-gold-light transition hover:text-white"
          >
            <Eye className="h-3.5 w-3.5" />
            360° Tour
          </button>

          <div className="hidden md:flex items-center gap-1 rounded-full border border-white/15 bg-black/50 p-1 backdrop-blur-xl">
            {(
              [
                { mode: "day", icon: Sun, label: "Day" },
                { mode: "sunset", icon: Sunset, label: "Sunset" },
                { mode: "night", icon: Moon, label: "Night" },
              ] as const
            ).map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                onClick={() => setLighting(mode)}
                title={`${label} lighting`}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition ${
                  lighting === mode
                    ? "bg-gold text-obsidian shadow-gold"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{label}</span>
              </button>
            ))}
          </div>

          <button
            onClick={() => openBooking(null)}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 md:px-5 md:py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-obsidian transition hover:bg-gold-light shadow-gold"
          >
            <Calendar className="h-3.5 w-3.5 hidden sm:inline" />
            Book a viewing
          </button>
        </nav>
      </header>

      <div className="pointer-events-none absolute bottom-6 left-5 right-5 z-20 flex flex-col items-start justify-end gap-4 md:bottom-10 md:left-10 md:right-auto md:max-w-md">
        {activeFloorData ? (
          <div className="glass-gold pointer-events-auto w-full rounded-2xl p-5 md:p-6 shadow-2xl transition-all">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-gold">
                  {activeFloorData.tier} · {activeFloorData.elevationFt} ft
                </p>
                <h2 className="mt-1 font-serif text-3xl font-medium text-white">
                  {activeFloorData.label}
                </h2>
              </div>
              <button
                onClick={() => setSelectedFloor(null)}
                title="Reset 3D camera"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 transition hover:border-gold/50 hover:text-gold"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-white/75">
              {activeFloorData.highlightNote}
            </p>

            <div className="mt-4 flex items-center justify-between text-xs text-white/70 border-t border-white/10 pt-3">
              <span>
                <strong className="text-white">
                  {activeFloorData.apartments.length}
                </strong>{" "}
                Residences on floor
              </span>
              <span className="text-emerald-300">
                {
                  activeFloorData.apartments.filter(
                    (a) => a.status === "Available"
                  ).length
                }{" "}
                Available
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2.5">
              <button
                onClick={handleOpenFloorView}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian transition hover:bg-gold-light shadow-gold"
              >
                View floor plan
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => setStage("tour")}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-medium text-white transition hover:border-gold/60 hover:text-gold-light"
              >
                <Eye className="h-3.5 w-3.5" />
                360°
              </button>
            </div>
          </div>
        ) : (
          <div className="pointer-events-auto max-w-md">
            <p className="text-[11px] uppercase tracking-[0.28em] text-gold">
              Waterfront Architectural Edition
            </p>
            <h1 className="mt-2 font-serif text-4xl sm:text-5xl md:text-6xl font-medium leading-[1.04] text-white drop-shadow">
              {PROJECT_INFO.name}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-white/80">
              {PROJECT_INFO.tagline}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setSelectedFloor(10)}
                className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian transition hover:bg-gold-light shadow-gold"
              >
                <Layers className="h-3.5 w-3.5" />
                Explore Levels
              </button>
              <button
                onClick={() => setStage("tour")}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-white backdrop-blur-md transition hover:border-gold/60 hover:text-gold-light"
              >
                <Eye className="h-3.5 w-3.5 text-gold" />
                360° Room Tour
              </button>
            </div>

            <div className="mt-4 hidden sm:inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3.5 py-1.5 text-[11px] text-white/65 backdrop-blur-md">
              <Move className="h-3 w-3 text-gold" />
              Drag to orbit · Scroll to zoom · Click any floor on the towers
            </div>
          </div>
        )}
      </div>

      {/* Architectural Inspection & Camera Viewpoints */}
      <div className="pointer-events-auto absolute bottom-6 right-5 z-20 hidden md:flex flex-col items-end gap-2 md:bottom-10 md:right-8">
        <div className="glass-panel flex items-center gap-1 rounded-full p-1 shadow-xl">
          {(
            [
              { mode: "standard", icon: Eye, label: "Realism" },
              { mode: "xray", icon: Box, label: "Core X-Ray" },
              { mode: "solar", icon: Wind, label: "Solar & Wind" },
            ] as const
          ).map(({ mode, icon: Icon, label }) => (
            <button
              key={mode}
              onClick={() => setInspectionMode(mode)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                inspectionMode === mode
                  ? "bg-gold text-obsidian shadow-gold"
                  : "text-white/75 hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="glass-panel flex items-center gap-1 rounded-full p-1 shadow-xl">
          <span className="inline-flex items-center gap-1 px-2 text-[10px] uppercase tracking-[0.18em] text-gold">
            <Camera className="h-3 w-3" />
          </span>
          {(
            [
              { preset: "overview", label: "Overview" },
              { preset: "waterfront", label: "Waterfront" },
              { preset: "skybridge", label: "Skybridge" },
              { preset: "penthouse", label: "Penthouse" },
            ] as const
          ).map(({ preset, label }) => (
            <button
              key={preset}
              onClick={() => {
                setSelectedFloor(null);
                setCameraPreset(preset);
              }}
              className={`rounded-full px-2.5 py-1 text-[11px] transition ${
                selectedFloor === null && cameraPreset === preset
                  ? "bg-white/20 text-white font-medium"
                  : "text-white/65 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <aside className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-2 md:right-8 sm:flex">
        <div className="glass-panel flex flex-col items-center rounded-2xl p-2 shadow-2xl">
          <span className="mb-1.5 px-2 pt-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-gold">
            Levels
          </span>
          <div className="flex flex-col gap-1">
            {floorsDescending.map((floor) => {
              const isSelected = selectedFloor === floor.level;
              const isHovered = hoveredFloor === floor.level;
              const isPenthouse = floor.level >= 13;
              return (
                <button
                  key={floor.level}
                  onClick={() => handleSelectFloor(floor.level)}
                  onMouseEnter={() => setHoveredFloor(floor.level)}
                  onMouseLeave={() => setHoveredFloor(null)}
                  className={`group relative flex h-8 w-14 items-center justify-center rounded-lg text-xs font-medium transition-all ${
                    isSelected
                      ? "bg-gold text-obsidian font-semibold shadow-gold scale-105"
                      : isHovered
                      ? "bg-gold/25 text-white border border-gold/50"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>{isPenthouse ? `PH ${floor.level}` : `L${floor.level}`}</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      <div className="absolute left-4 right-4 top-[72px] z-20 flex items-center justify-between gap-2 sm:hidden">
        <div className="glass-panel flex flex-1 items-center gap-1.5 overflow-x-auto rounded-full px-2.5 py-1.5">
          {floorsDescending.map((floor) => {
            const isSelected = selectedFloor === floor.level;
            return (
              <button
                key={floor.level}
                onClick={() => handleSelectFloor(floor.level)}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  isSelected
                    ? "bg-gold text-obsidian font-semibold"
                    : "text-white/75"
                }`}
              >
                L{floor.level}
              </button>
            );
          })}
        </div>

        <button
          onClick={() =>
            setLighting((prev) =>
              prev === "day" ? "sunset" : prev === "sunset" ? "night" : "day"
            )
          }
          className="glass-panel flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gold"
          aria-label="Switch lighting mode"
        >
          {lighting === "day" ? (
            <Sun className="h-4 w-4" />
          ) : lighting === "sunset" ? (
            <Sunset className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </div>

      {stage === "floor" && activeFloorData && (
        <FloorViewModal
          floor={activeFloorData}
          onChangeFloor={(lvl) => setSelectedFloor(lvl)}
          onSelectApartment={handleSelectApartment}
          onBackToHero={() => setStage("hero")}
        />
      )}

      {stage === "plan" && selectedApartment && (
        <ApartmentPlanModal
          apartment={selectedApartment}
          onBackToFloor={() => setStage("floor")}
          onOpenTour={() => setStage("tour")}
          onBookViewing={(apt) => openBooking(apt)}
        />
      )}

      {stage === "tour" && (
        <RoomTour360
          apartment={selectedApartment}
          lighting={lighting}
          onChangeLighting={setLighting}
          onBack={() =>
            setStage(selectedApartment ? "plan" : "hero")
          }
          onBookViewing={() => openBooking(selectedApartment)}
        />
      )}

      <ContactModal
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
        selectedApartment={bookingApartment}
      />

      <AboutModal
        isOpen={aboutOpen}
        onClose={() => setAboutOpen(false)}
        onBookViewing={() => openBooking(null)}
      />
    </main>
  );
}
