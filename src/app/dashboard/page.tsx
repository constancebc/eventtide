"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import {
  deleteEvent,
  getEventsCreatedBy,
  getEventsRegisteredBy,
  isSoldOut,
} from "@/lib/events";
import { formatEventDate, getFirebaseErrorMessage } from "@/lib/utils";
import type { Event } from "@/types";

function DashboardContent() {
  const { user, profile } = useAuth();
  const [created, setCreated] = useState<Event[]>([]);
  const [rsvps, setRsvps] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setError("");
    try {
      const [hosted, attending] = await Promise.all([
        getEventsCreatedBy(user.uid),
        getEventsRegisteredBy(user.uid),
      ]);
      setCreated(hosted);
      setRsvps(attending);
    } catch (err) {
      console.error(err);
      setError(
        getFirebaseErrorMessage(err) +
          " If this persists, add the composite indexes noted in the README.",
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!user) return;
      try {
        const [hosted, attending] = await Promise.all([
          getEventsCreatedBy(user.uid),
          getEventsRegisteredBy(user.uid),
        ]);
        if (cancelled) return;
        setCreated(hosted);
        setRsvps(attending);
      } catch (err) {
        if (cancelled) return;
        console.error(err);
        setError(
          getFirebaseErrorMessage(err) +
            " If this persists, add the composite indexes noted in the README.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [user]);

  async function handleDelete(eventId: string) {
    if (!user) return;
    const confirmed = window.confirm(
      "Delete this event? This cannot be undone.",
    );
    if (!confirmed) return;

    setDeletingId(eventId);
    try {
      await deleteEvent(eventId, user.uid);
      await load();
    } catch (err) {
      alert(getFirebaseErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
            Your space
          </p>
          <h1 className="font-display mt-2 text-4xl tracking-tight text-[var(--ink)] sm:text-5xl">
            Hello{profile?.displayName ? `, ${profile.displayName}` : ""}
          </h1>
          <p className="mt-3 max-w-xl text-[var(--muted)]">
            Manage the events you host and the nights you&apos;ve reserved.
          </p>
        </div>
        <Link href="/events/new" className="btn-primary">
          Host an event
        </Link>
      </div>

      {error ? (
        <p className="mb-6 rounded-2xl bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="text-[var(--muted)]">Loading your events…</p>
      ) : (
        <div className="grid gap-8 lg:grid-cols-2">
          <section className="rounded-[2rem] border border-[var(--line)] bg-[var(--paper)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
            <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">
              Hosting
            </h2>
            {created.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--muted)]">
                You haven&apos;t created any events yet.
              </p>
            ) : (
              <ul className="mt-6 divide-y divide-[var(--line)]">
                {created.map((event) => (
                  <li key={event.id} className="py-5 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          href={`/events/${event.id}`}
                          className="text-lg font-semibold text-[var(--ink)] transition hover:text-[var(--accent)]"
                        >
                          {event.title}
                        </Link>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {formatEventDate(event.dateTime)} · {event.location}
                        </p>
                        <p className="mt-1 text-sm text-[var(--ink-soft)]">
                          {event.attendeeCount}/{event.maxAttendees} registered
                          {isSoldOut(event) ? " · Sold out" : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <Link
                          href={`/events/${event.id}/edit`}
                          className="btn-ghost px-3 py-1.5 text-xs"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={deletingId === event.id}
                          onClick={() => handleDelete(event.id)}
                          className="rounded-full border border-[var(--danger)]/25 px-3 py-1.5 text-xs font-semibold text-[var(--danger)] transition hover:bg-[var(--danger-soft)] disabled:opacity-60"
                        >
                          {deletingId === event.id ? "…" : "Delete"}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-[2rem] border border-[var(--line)] bg-[var(--paper)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
            <h2 className="font-display text-3xl tracking-tight text-[var(--ink)]">
              Going
            </h2>
            {rsvps.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--muted)]">
                No upcoming RSVPs.{" "}
                <Link href="/" className="font-semibold text-[var(--accent)]">
                  Browse events
                </Link>
              </p>
            ) : (
              <ul className="mt-6 divide-y divide-[var(--line)]">
                {rsvps.map((event) => (
                  <li key={event.id} className="py-5 first:pt-0 last:pb-0">
                    <Link
                      href={`/events/${event.id}`}
                      className="text-lg font-semibold text-[var(--ink)] transition hover:text-[var(--accent)]"
                    >
                      {event.title}
                    </Link>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {formatEventDate(event.dateTime)} · {event.location}
                    </p>
                    <p className="mt-1 text-sm text-[var(--ink-soft)]">
                      Hosted by {event.organizerName}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
