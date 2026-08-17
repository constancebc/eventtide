"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  cancelRegistration,
  isSoldOut,
  registerForEvent,
  spotsRemaining,
} from "@/lib/events";
import { getFirebaseErrorMessage } from "@/lib/utils";
import type { Event } from "@/types";

type RsvpControlsProps = {
  event: Event;
};

export function RsvpControls({ event }: RsvpControlsProps) {
  const { user, profile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const soldOut = isSoldOut(event);
  const remaining = spotsRemaining(event);
  const isOrganizer = Boolean(user && event.organizerId === user.uid);
  const isRegistered = Boolean(
    user && event.registeredUserIds.includes(user.uid),
  );

  async function handleRegister() {
    if (!user || !profile) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await registerForEvent(event.id, {
        uid: user.uid,
        email: profile.email || user.email || "",
        displayName: profile.displayName,
      });
      setMessage("You're registered. See you there!");
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel() {
    if (!user) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await cancelRegistration(event.id, user.uid);
      setMessage("Registration cancelled.");
    } catch (err) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-5 shadow-[var(--shadow-soft)]">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted)]">Capacity</p>
          <p className="text-lg font-semibold text-[var(--ink)]">
            {event.attendeeCount}/{event.maxAttendees} registered
          </p>
        </div>
        {soldOut ? (
          <span className="rounded-full bg-[var(--danger-soft)] px-3 py-1 text-sm font-semibold text-[var(--danger)]">
            Sold out
          </span>
        ) : (
          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-sm font-semibold text-[var(--accent-deep)]">
            {remaining} open
          </span>
        )}
      </div>

      {!user ? (
        <p className="text-sm text-[var(--ink-soft)]">
          <Link href="/login" className="font-semibold text-[var(--accent)]">
            Log in
          </Link>{" "}
          to RSVP for this event.
        </p>
      ) : isOrganizer ? (
        <p className="text-sm text-[var(--ink-soft)]">
          You are the organizer of this event.
        </p>
      ) : isRegistered ? (
        <button
          type="button"
          disabled={busy}
          onClick={handleCancel}
          className="btn-ghost w-full"
        >
          {busy ? "Updating…" : "Cancel RSVP"}
        </button>
      ) : soldOut ? (
        <button type="button" disabled className="btn-primary w-full opacity-50">
          Sold out
        </button>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={handleRegister}
          className="btn-primary w-full"
        >
          {busy ? "Registering…" : "Reserve your spot"}
        </button>
      )}

      {message ? (
        <p className="text-sm font-medium text-[var(--accent-deep)]">{message}</p>
      ) : null}
      {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}
    </div>
  );
}
