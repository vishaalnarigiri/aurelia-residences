"use client";

import React from "react";
import { X, Building2, Sparkles, MapPin, ShieldCheck, Calendar } from "lucide-react";
import { PROJECT_INFO } from "@/data/residences";

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookViewing: () => void;
}

export default function AboutModal({
  isOpen,
  onClose,
  onBookViewing,
}: AboutModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/70 backdrop-blur-sm">
      <div className="glass-panel relative flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-l border-white/15 p-7 md:p-9 shadow-2xl">
        <div>
          <button
            onClick={onClose}
            className="absolute right-6 top-6 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition hover:border-gold/50 hover:text-gold"
            aria-label="Close about panel"
          >
            <X className="h-4 w-4" />
          </button>

          <p className="text-[11px] uppercase tracking-[0.26em] text-gold">
            Architectural Vision
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium text-white">
            {PROJECT_INFO.name}
          </h2>
          <p className="mt-1 font-serif text-lg italic text-gold-light">
            “{PROJECT_INFO.tagline}”
          </p>

          <p className="mt-6 text-sm leading-relaxed text-white/75">
            Conceived by <strong className="text-white">{PROJECT_INFO.architects}</strong>,
            Aurelia Residences pairs two cantilevered travertine and bronze towers
            around a serene waterfront reflecting courtyard. Connected at Level 8
            by a botanical Sky Bridge, every residence is oriented to capture
            uninterrupted horizon light and acoustic stillness.
          </p>

          <div className="mt-7 grid grid-cols-2 gap-3">
            {[
              { label: "Towers", value: "2 Sculpted Towers" },
              { label: "Residences", value: `${PROJECT_INFO.totalResidences} Private Homes` },
              { label: "Completion", value: PROJECT_INFO.completion },
              { label: "Elevation", value: "14 Curated Levels" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/10 bg-black/35 p-3.5"
              >
                <span className="text-[10px] uppercase tracking-[0.2em] text-white/50">
                  {stat.label}
                </span>
                <p className="mt-1 font-serif text-lg text-white">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-7 space-y-4 border-t border-white/10 pt-6">
            <p className="text-[11px] uppercase tracking-[0.22em] text-gold">
              Signature Resident Amenities
            </p>
            {[
              {
                icon: Sparkles,
                title: "Rooftop Infinity Pool & Sky Pergola",
                desc: "Heated mineral lap pool crowning Level 14 with private sunset cabanas.",
              },
              {
                icon: Building2,
                title: "Level 8 Suspended Sky Bridge Lounge",
                desc: "Botanical glass sanctuary uniting North and South Towers with a private library.",
              },
              {
                icon: ShieldCheck,
                title: "24/7 White-Glove Concierge & Private Lifts",
                desc: "Biometric direct-to-residence elevator vestibules and valet subterranean arrival.",
              },
              {
                icon: MapPin,
                title: PROJECT_INFO.location,
                desc: "Steps from the waterfront marina, cultural promenade, and fine dining.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gold/30 bg-gold/10 text-gold">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-white">{title}</h4>
                  <p className="mt-0.5 text-xs leading-relaxed text-white/60">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-5">
          <button
            onClick={() => {
              onClose();
              onBookViewing();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian transition hover:bg-gold-light shadow-gold"
          >
            <Calendar className="h-4 w-4" />
            Schedule a Private Gallery Visit
          </button>
        </div>
      </div>
    </div>
  );
}
