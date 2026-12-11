"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Eye,
  Calendar,
  Maximize2,
  BedDouble,
  Bath,
  Sun,
  Compass,
  CheckCircle2,
} from "lucide-react";
import { Apartment, PlanVariant } from "@/data/residences";

interface ApartmentPlanModalProps {
  apartment: Apartment;
  onBackToFloor: () => void;
  onOpenTour: () => void;
  onBookViewing: (apartment: Apartment) => void;
}

interface RoomZone {
  id: string;
  label: string;
  dim: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

const PLAN_ROOMS: Record<PlanVariant, RoomZone[]> = {
  corner3: [
    { id: "living", label: "Grand Living Salon", dim: "26′ × 18′", x: 60, y: 80, w: 340, h: 210 },
    { id: "kitchen", label: "Chef's Kitchen & Island", dim: "16′ × 13′", x: 400, y: 80, w: 190, h: 150 },
    { id: "terrace", label: "Wrap-Around Sunset Loggia", dim: "340 sq ft", x: 60, y: 20, w: 530, h: 58 },
    { id: "primary", label: "Primary Suite", dim: "18′ × 15′", x: 590, y: 80, w: 160, h: 210 },
    { id: "spa", label: "Primary Limestone Spa", dim: "14′ × 11′", x: 590, y: 290, w: 160, h: 120 },
    { id: "bed2", label: "Bedroom 2 En-Suite", dim: "14′ × 13′", x: 60, y: 290, w: 210, h: 175 },
    { id: "bed3", label: "Bedroom 3 / Study", dim: "13′ × 12′", x: 270, y: 290, w: 180, h: 175 },
    { id: "foyer", label: "Private Elevator Foyer", dim: "12′ × 10′", x: 450, y: 230, w: 140, h: 180 },
  ],
  panorama2: [
    { id: "terrace", label: "Panoramic Dining Terrace", dim: "210 sq ft", x: 70, y: 25, w: 660, h: 60 },
    { id: "living", label: "Panorama Salon & Dining", dim: "25′ × 17′", x: 70, y: 85, w: 410, h: 205 },
    { id: "kitchen", label: "Sculpted Travertine Kitchen", dim: "15′ × 12′", x: 480, y: 85, w: 250, h: 145 },
    { id: "primary", label: "Primary Suite", dim: "17′ × 14′", x: 70, y: 290, w: 250, h: 175 },
    { id: "spa", label: "En-Suite Bath & Dressing", dim: "13′ × 11′", x: 320, y: 290, w: 160, h: 175 },
    { id: "bed2", label: "Guest Suite", dim: "14′ × 13′", x: 480, y: 230, w: 250, h: 235 },
  ],
  terrace3: [
    { id: "terrace", label: "Cantilevered Sky Terrace", dim: "410 sq ft", x: 50, y: 20, w: 700, h: 72 },
    { id: "living", label: "Double-Aspect Great Room", dim: "28′ × 19′", x: 50, y: 92, w: 360, h: 208 },
    { id: "kitchen", label: "Show Kitchen + Wine Gallery", dim: "18′ × 13′", x: 410, y: 92, w: 195, h: 160 },
    { id: "primary", label: "Primary Suite", dim: "19′ × 15′", x: 605, y: 92, w: 145, h: 218 },
    { id: "spa", label: "Soaking Tub Spa", dim: "14′ × 12′", x: 605, y: 310, w: 145, h: 155 },
    { id: "bed2", label: "Suite Two", dim: "15′ × 13′", x: 50, y: 300, w: 205, h: 165 },
    { id: "bed3", label: "Suite Three", dim: "14′ × 13′", x: 255, y: 300, w: 200, h: 165 },
    { id: "foyer", label: "Gallery Foyer", dim: "15′ × 11′", x: 455, y: 252, w: 150, h: 213 },
  ],
  penthouse4: [
    { id: "terrace", label: "360° Crown Terrace & Summer Kitchen", dim: "1,120 sq ft", x: 40, y: 18, w: 720, h: 75 },
    { id: "living", label: "Double-Height Crown Salon", dim: "34′ × 22′", x: 40, y: 93, w: 390, h: 210 },
    { id: "kitchen", label: "Chef's Kitchen & Catering Pantry", dim: "20′ × 14′", x: 430, y: 93, w: 175, h: 155 },
    { id: "primary", label: "Primary Wing & Lounge", dim: "22′ × 16′", x: 605, y: 93, w: 155, h: 225 },
    { id: "spa", label: "Private Hammam & Spa", dim: "16′ × 12′", x: 605, y: 318, w: 155, h: 152 },
    { id: "bed2", label: "Bedroom Suite 2", dim: "16′ × 14′", x: 40, y: 303, w: 195, h: 167 },
    { id: "bed3", label: "Bedroom Suite 3", dim: "15′ × 14′", x: 235, y: 303, w: 195, h: 167 },
    { id: "bed4", label: "Suite 4 / Executive Library", dim: "15′ × 13′", x: 430, y: 248, w: 175, h: 222 },
  ],
};

export default function ApartmentPlanModal({
  apartment,
  onBackToFloor,
  onOpenTour,
  onBookViewing,
}: ApartmentPlanModalProps) {
  const rooms = PLAN_ROOMS[apartment.planVariant];
  const [hoveredRoom, setHoveredRoom] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-obsidian/95 backdrop-blur-2xl overflow-y-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4 md:px-10">
        <div className="flex items-center gap-4">
          <button
            onClick={onBackToFloor}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.18em] text-alabaster transition hover:border-gold/50 hover:text-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Level {apartment.floor}
          </button>
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-gold">
              {apartment.tower} · Level {apartment.floor} · {apartment.type}
            </p>
            <h2 className="font-serif text-2xl md:text-3xl font-medium text-white">
              {apartment.unitNumber} — Architectural Plan
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenTour}
            className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-gold/15 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold-light transition hover:bg-gold/25"
          >
            <Eye className="h-4 w-4" />
            360° Room Tour
          </button>
          <button
            onClick={() => onBookViewing(apartment)}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian transition hover:bg-gold-light shadow-gold"
          >
            <Calendar className="h-4 w-4" />
            Book a Viewing
          </button>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-8 px-6 py-8 lg:grid-cols-12 md:px-10">
        <div className="flex flex-col lg:col-span-8">
          <div className="relative rounded-2xl border border-white/12 bg-[#0b0e14] p-4 md:p-6 shadow-2xl">
            <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-white/50">
              <span>Architectural Residence Drawing · Scale 1:100</span>
              <span className="inline-flex items-center gap-1.5 text-gold">
                <Compass className="h-3.5 w-3.5" /> {apartment.exposure}
              </span>
            </div>

            <svg
              viewBox="0 0 800 500"
              className="h-auto w-full rounded-xl border border-white/10 bg-[#080b10]"
              role="img"
              aria-label={`Architectural floor plan for ${apartment.unitNumber}`}
            >
              <defs>
                <pattern
                  id="archGrid"
                  width="25"
                  height="25"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 25 0 L 0 0 0 25"
                    fill="none"
                    stroke="rgba(201,168,106,0.09)"
                    strokeWidth="0.7"
                  />
                </pattern>
              </defs>

              <rect width="800" height="500" fill="url(#archGrid)" />

              {rooms.map((room) => {
                const isActive = hoveredRoom === room.id;
                const isTerrace = room.id === "terrace";
                return (
                  <g
                    key={room.id}
                    onMouseEnter={() => setHoveredRoom(room.id)}
                    onMouseLeave={() => setHoveredRoom(null)}
                    className="cursor-pointer transition-all"
                  >
                    <rect
                      x={room.x}
                      y={room.y}
                      width={room.w}
                      height={room.h}
                      fill={
                        isActive
                          ? "rgba(201,168,106,0.22)"
                          : isTerrace
                          ? "rgba(201,168,106,0.07)"
                          : "rgba(255,255,255,0.025)"
                      }
                      stroke={isActive ? "#E4C992" : isTerrace ? "#C9A86A" : "rgba(245,242,235,0.45)"}
                      strokeWidth={isActive ? 2.5 : isTerrace ? 1.5 : 2}
                      strokeDasharray={isTerrace ? "6 4" : undefined}
                    />

                    {room.id === "living" && (
                      <g opacity="0.32" stroke="#C9A86A" fill="none" strokeWidth="1.2">
                        <rect x={room.x + 34} y={room.y + 42} width="120" height="54" rx="4" />
                        <rect x={room.x + 56} y={room.y + 114} width="76" height="36" rx="3" />
                        <circle cx={room.x + room.w - 70} cy={room.y + 95} r="32" />
                      </g>
                    )}

                    {room.id === "kitchen" && (
                      <g opacity="0.38" stroke="#E4C992" fill="none" strokeWidth="1.2">
                        <rect x={room.x + 24} y={room.y + 24} width={room.w - 48} height="22" rx="2" />
                        <rect x={room.x + 36} y={room.y + 72} width={room.w - 72} height="34" rx="3" />
                      </g>
                    )}

                    {room.id === "primary" && (
                      <g opacity="0.32" stroke="#C9A86A" fill="none" strokeWidth="1.2">
                        <rect x={room.x + 28} y={room.y + 48} width="84" height="72" rx="3" />
                      </g>
                    )}

                    <text
                      x={room.x + room.w / 2}
                      y={room.y + room.h / 2 - 5}
                      textAnchor="middle"
                      fill={isActive ? "#FFFFFF" : "#F5F2EB"}
                      fontSize="12"
                      fontWeight="600"
                      letterSpacing="0.06em"
                    >
                      {room.label.toUpperCase()}
                    </text>
                    <text
                      x={room.x + room.w / 2}
                      y={room.y + room.h / 2 + 13}
                      textAnchor="middle"
                      fill={isActive ? "#E4C992" : "rgba(201,168,106,0.8)"}
                      fontSize="11"
                    >
                      {room.dim}
                    </text>
                  </g>
                );
              })}

              <g transform="translate(50, 483)">
                <line x1="0" y1="0" x2="100" y2="0" stroke="#C9A86A" strokeWidth="1.5" />
                <line x1="0" y1="-4" x2="0" y2="4" stroke="#C9A86A" strokeWidth="1.5" />
                <line x1="100" y1="-4" x2="100" y2="4" stroke="#C9A86A" strokeWidth="1.5" />
                <text x="112" y="4" fill="rgba(255,255,255,0.55)" fontSize="10">
                  0 — 15 FT
                </text>
              </g>
            </svg>

            <div className="mt-4 flex flex-wrap gap-2">
              {rooms.map((r) => (
                <button
                  key={r.id}
                  onMouseEnter={() => setHoveredRoom(r.id)}
                  onMouseLeave={() => setHoveredRoom(null)}
                  className={`rounded-full border px-3 py-1 text-[11px] transition ${
                    hoveredRoom === r.id
                      ? "border-gold bg-gold/20 text-white"
                      : "border-white/10 bg-white/[0.03] text-white/65 hover:border-white/25"
                  }`}
                >
                  {r.label} <span className="text-gold/80">· {r.dim}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 lg:col-span-4">
          <div className="glass-panel rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-[0.22em] text-gold">
                Residence Summary
              </span>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                {apartment.status}
              </span>
            </div>

            <p className="mt-3 font-serif text-3xl font-semibold text-white">
              {apartment.price}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              {apartment.description}
            </p>

            <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-white/60">
                  <Maximize2 className="h-4 w-4 text-gold" /> Interior Area
                </span>
                <span className="font-medium text-white">
                  {apartment.areaSqFt.toLocaleString()} sq ft ({apartment.areaSqM} m²)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-white/60">
                  <Sun className="h-4 w-4 text-gold" /> Exterior Terrace
                </span>
                <span className="font-medium text-white">
                  {apartment.terraceSqFt} sq ft ({apartment.balconies} {apartment.balconies === 1 ? "Balcony" : "Balconies"})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-white/60">
                  <BedDouble className="h-4 w-4 text-gold" /> Bedrooms
                </span>
                <span className="font-medium text-white">{apartment.bedrooms}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-white/60">
                  <Bath className="h-4 w-4 text-gold" /> Bathrooms
                </span>
                <span className="font-medium text-white">{apartment.bathrooms}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/60">Ceiling Height</span>
                <span className="font-medium text-white">{apartment.ceilingHeight}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/60">Exposure</span>
                <span className="font-medium text-white">{apartment.exposure}</span>
              </div>
            </div>

            <div className="mt-6 space-y-2 border-t border-white/10 pt-5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
                Signature Specifications
              </p>
              {[
                "Honed Roman travertine slabs & brushed bronze fixtures",
                "Triple-glazed acoustic curtain wall with motorized shades",
                "Gaggenau 400 Series culinary suite & wine column",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 text-xs text-white/75">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-col gap-3">
              <button
                onClick={onOpenTour}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-gold/60 bg-gold/15 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-gold-light transition hover:bg-gold/25"
              >
                <Eye className="h-4 w-4" />
                Enter 360° Room Tour
              </button>
              <button
                onClick={() => onBookViewing(apartment)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian transition hover:bg-gold-light shadow-gold"
              >
                <Calendar className="h-4 w-4" />
                Book a Private Viewing
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
