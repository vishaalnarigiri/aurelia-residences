"use client";

import React, { useState, useEffect } from "react";
import { X, CheckCircle2, AlertCircle, Loader2, Calendar, Mail, Phone, User } from "lucide-react";
import { Apartment, PROJECT_INFO } from "@/data/residences";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedApartment: Apartment | null;
}

export default function ContactModal({
  isOpen,
  onClose,
  selectedApartment,
}: ContactModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStatus("idle");
      setFeedback("");
      setPreviewUrl(null);
      if (!preferredDate) {
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 3);
        setPreferredDate(nextWeek.toISOString().split("T")[0]);
      }
    }
  }, [isOpen, preferredDate]);

  if (!isOpen) return null;

  const residenceLabel = selectedApartment
    ? `${selectedApartment.unitNumber} (Level ${selectedApartment.floor} · ${selectedApartment.type})`
    : "General Private Gallery Viewing";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus("idle");
    setFeedback("");

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
    ).replace(/\/$/, "");

    try {
      const res = await fetch(`${apiUrl}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          preferredDate,
          message,
          residence: residenceLabel,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Unable to submit viewing request.");
      }

      setStatus("success");
      setConfirmationSent(Boolean(data.confirmationSent));
      setPreviewUrl(typeof data.previewUrl === "string" ? data.previewUrl : null);
      setFeedback(
        data.message || "Your private viewing request has been sent."
      );
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setStatus("error");
      setFeedback(
        err instanceof Error
          ? err.message
          : "Network error — please ensure the Bun/Elysia backend is running."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md overflow-y-auto">
      <div className="glass-gold relative w-full max-w-xl rounded-2xl p-6 md:p-8 shadow-2xl my-auto">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/75 transition hover:border-gold/50 hover:text-gold"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[11px] uppercase tracking-[0.25em] text-gold">
          Private Sales Gallery · {PROJECT_INFO.name}
        </p>
        <h2 className="mt-1 font-serif text-3xl font-medium text-white">
          Book a Private Viewing
        </h2>
        <p className="mt-1.5 text-sm text-white/65">
          Experience the architectural scale model and material atelier in person or via private virtual consultation.
        </p>

        <div className="mt-4 rounded-xl border border-gold/30 bg-gold/10 px-4 py-2.5 text-xs text-gold-light">
          <span className="uppercase tracking-[0.16em] text-white/60 mr-2">
            Inquiry For:
          </span>
          <strong className="font-semibold text-white">{residenceLabel}</strong>
        </div>

        {status === "success" ? (
          <div className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-6 text-center">
            <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-400" />
            <h3 className="mt-3 font-serif text-2xl text-white">
              Appointment Request Confirmed
            </h3>
            <p className="mt-2 text-sm text-white/75">{feedback}</p>
            {confirmationSent && (
              <p className="mt-2 text-xs text-emerald-300/90">
                A confirmation email has also been sent to your inbox.
              </p>
            )}
            {previewUrl && (
              <p className="mt-2 text-xs text-gold-light">
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:text-white"
                >
                  Open SMTP Email Preview
                </a>
              </p>
            )}
            <button
              onClick={onClose}
              className="mt-6 rounded-full bg-gold px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian transition hover:bg-gold-light"
            >
              Return to Residences
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-white/65">
                  <User className="h-3.5 w-3.5 text-gold" /> Full Name *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Rostova"
                  className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-white/65">
                  <Mail className="h-3.5 w-3.5 text-gold" /> Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@example.com"
                  className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-white/65">
                  <Phone className="h-3.5 w-3.5 text-gold" /> Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  minLength={5}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 234-8900"
                  className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-white/65">
                  <Calendar className="h-3.5 w-3.5 text-gold" /> Preferred Date *
                </label>
                <input
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-white/65">
                Message / Viewing Preferences
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us if you prefer an in-person private gallery tour or a live virtual walkthrough..."
                className="w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-gold focus:outline-none resize-none"
              />
            </div>

            {status === "error" && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-400/30 bg-red-500/10 p-3.5 text-xs text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{feedback}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-obsidian transition hover:bg-gold-light disabled:opacity-60 shadow-gold"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending Request...
                </>
              ) : (
                "Confirm Private Viewing Request"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
