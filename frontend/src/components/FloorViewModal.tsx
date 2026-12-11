"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  BedDouble,
  Bath,
  Sun,
  Maximize2,
  Compass,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
} from "lucide-react";
import { Apartment, FloorData, FLOORS } from "@/data/residences";

interface FloorViewModalProps {
  floor: FloorData;
  onChangeFloor: (level: number) => void;
  onSelectApartment: (apt: Apartment) => void;
  onBackToHero: () => void;
}

const STATUS_STYLES: Record<
  Apartment["status"],
  { badge: string; dot: string; border: string; bg: string }
> = {
  Available: {
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
    dot: "bg-emerald-400",
    border: "border-gold/50 hover:border-gold",
    bg: "bg-gold/[0.08] hover:bg-gold/[0.18]",
  },
  Reserved: {
    badge: "bg-amber-500/15 text-amber-300 border-amber-400/30",
    dot: "bg-amber-400",
    border: "border-amber-400/40 hover:border-amber-300",
    bg: "bg-amber-500/[0.07] hover:bg-amber-500/[0.15]",
  },
  Sold: {
    badge: "bg-white/10 text-white/50 border-white/15",
    dot: "bg-white/40",
    border: "border-white/15 hover:border-white/30",
    bg: "bg-white/[0.03] hover:bg-white/[0.07]",
  },
};

export default function FloorViewModal({
  floor,
  onChangeFloor,
  onSelectApartment,
  onBackToHero,
}: FloorViewModalProps) {
  const [activeApt, setActiveApt] = useState<Apartment>(floor.apartments[0]);

  useEffect(() => {
    setActiveApt(floor.apartments[0]);
  }, [floor]);

  const currentIndex = FLOORS.findIndex((f) => f.level === floor.level);
  const canPrev = currentIndex > 0;
  const canNext = currentIndex < FLOORS.length - 1;
  const isPenthouse = floor.level >= 13;

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-obsidian/92 backdrop-blur-2xl overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4 md:px-10">
        <div className="flex items-center gap-4">
          <button
            onClick={onBackToHero}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.18em] text-alabaster transition hover:border-gold/50 hover:text-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            3D Exterior
          </button>
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-gold">
              {floor.tier} · Elevation {floor.elevationFt} ft
            </p>
            <h2 className="font-serif text-2xl md:text-3xl font-medium text-white">
              {floor.label} — Floorplate Overview
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled={!canPrev}
            onClick={() => canPrev && onChangeFloor(FLOORS[currentIndex - 1].level)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-alabaster transition hover:border-gold/50 disabled:opacity-30"
            aria-label="Previous Level"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[88px] text-center text-xs uppercase tracking-[0.2em] text-white/80">
            {floor.label}
          </span>
          <button
            disabled={!canNext}
            onClick={() => canNext && onChangeFloor(FLOORS[currentIndex + 1].level)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-alabaster transition hover:border-gold/50 disabled:opacity-30"
            aria-label="Next Level"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-8 px-6 py-8 lg:grid-cols-12 md:px-10">
        <div className="flex flex-col lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-white/65">{floor.highlightNote}</p>
            <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.15em] text-white/60">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" /> Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" /> Reserved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-white/40" /> Sold
              </span>
            </div>
          </div>

          <div className="relative aspect-[16/11] w-full rounded-2xl border border-white/12 bg-[#0d1017] p-5 shadow-2xl overflow-hidden">
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(201,168,106,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,168,106,0.16) 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
            />

            <div className="pointer-events-none absolute right-4 top-4 z-10 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-gold">
              <Compass className="h-3.5 w-3.5" /> N
            </div>

            <div className="pointer-events-none absolute left-1/2 top-1/2 z-0 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center">
              <span className="text-[9px] uppercase tracking-[0.24em] text-white/45">
                {floor.level === 8
                  ? "Sky Bridge & Private Lifts"
                  : isPenthouse
                  ? "Private Penthouse Lift Lobby"
                  : "Elevator Core & Gallery"}
              </span>
            </div>

            <div className="relative h-full w-full">
              {floor.apartments.map((apt) => {
                const isSelected = activeApt.id === apt.id;
                const st = STATUS_STYLES[apt.status];
                return (
                  <button
                    key={apt.id}
                    type="button"
                    onMouseEnter={() => setActiveApt(apt)}
                    onFocus={() => setActiveApt(apt)}
                    onClick={() => setActiveApt(apt)}
                    onDoubleClick={() => onSelectApartment(apt)}
                    style={{
                      left: `${apt.plateRect.x}%`,
                      top: `${apt.plateRect.y}%`,
                      width: `${apt.plateRect.w}%`,
                      height: `${apt.plateRect.h}%`,
                    }}
                    className={`absolute flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all duration-300 ${
                      isSelected
                        ? "border-gold bg-gold/20 shadow-gold ring-1 ring-gold/60 scale-[1.01] z-10"
                        : `${st.border} ${st.bg}`
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="block text-[10px] uppercase tracking-[0.2em] text-gold">
                          {apt.tower}
                        </span>
                        <span className="font-serif text-lg md:text-xl font-semibold text-white">
                          {apt.unitNumber}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${st.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                        {apt.status}
                      </span>
                    </div>

                    <div className="my-2 hidden flex-1 rounded-lg border border-dashed border-white/15 sm:grid sm:grid-cols-3 sm:gap-1 sm:p-1.5 opacity-60">
                      <div className="col-span-2 rounded border border-white/10" />
                      <div className="rounded border border-white/10" />
                    </div>

                    <div className="flex items-end justify-between text-xs text-white/80">
                      <span className="font-medium">{apt.type}</span>
                      <span className="text-white/60">
                        {apt.areaSqFt.toLocaleString()} sq ft
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-3 text-center text-xs text-white/45">
            Hover or tap any residence on the floorplate to inspect its specifications, then open the detailed architectural plan.
          </p>
        </div>

        <div className="flex flex-col justify-between lg:col-span-5">
          <div className="glass-gold rounded-2xl p-6 md:p-7 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-gold">
                  {activeApt.tower} · {floor.label}
                </p>
                <h3 className="mt-1 font-serif text-3xl font-medium text-white">
                  {activeApt.unitNumber}
                </h3>
                <p className="mt-0.5 text-sm font-medium text-gold-light">
                  {activeApt.type}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                  STATUS_STYLES[activeApt.status].badge
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    STATUS_STYLES[activeApt.status].dot
                  }`}
                />
                {activeApt.status}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-white/75">
              {activeApt.description}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-black/35 p-3.5">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/50">
                  <Maximize2 className="h-3.5 w-3.5 text-gold" /> Total Area
                </div>
                <p className="mt-1.5 text-lg font-semibold text-white">
                  {activeApt.areaSqFt.toLocaleString()} sq ft
                </p>
                <p className="text-xs text-white/50">
                  {activeApt.areaSqM} m² + {activeApt.terraceSqFt} sq ft terrace
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/35 p-3.5">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/50">
                  <BedDouble className="h-3.5 w-3.5 text-gold" /> Bedrooms
                </div>
                <p className="mt-1.5 text-lg font-semibold text-white">
                  {activeApt.bedrooms} Suites
                </p>
                <p className="text-xs text-white/50">
                  Ceilings {activeApt.ceilingHeight}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/35 p-3.5">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/50">
                  <Bath className="h-3.5 w-3.5 text-gold" /> Bathrooms
                </div>
                <p className="mt-1.5 text-lg font-semibold text-white">
                  {activeApt.bathrooms} Baths
                </p>
                <p className="text-xs text-white/50">Heated travertine spa</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/35 p-3.5">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/50">
                  <Sun className="h-3.5 w-3.5 text-gold" /> Balconies
                </div>
                <p className="mt-1.5 text-lg font-semibold text-white">
                  {activeApt.balconies} {activeApt.balconies === 1 ? "Loggia" : "Loggias"}
                </p>
                <p className="text-xs text-white/50">{activeApt.exposure}</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
              <div>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-white/50">
                  Offering Price
                </span>
                <span className="font-serif text-2xl font-semibold text-white">
                  {activeApt.price}
                </span>
              </div>

              <button
                onClick={() => onSelectApartment(activeApt)}
                className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian transition hover:bg-gold-light shadow-gold"
              >
                View Apartment Plan
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {floor.apartments.map((apt) => (
              <button
                key={apt.id}
                onClick={() => setActiveApt(apt)}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                  activeApt.id === apt.id
                    ? "border-gold/70 bg-gold/15 text-white"
                    : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{apt.unitNumber}</span>
                  <span className="text-[10px] text-gold">{apt.price}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-white/50">{apt.type}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
