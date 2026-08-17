"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { RsvpControls } from "@/components/RsvpControls";
import { useAuth } from "@/context/AuthContext";
import { coverForEvent } from "@/lib/covers";
import { isSoldOut, subscribeToEvent } from "@/lib/events";
import { formatEventDate } from "@/lib/utils";
import type { Event } from "@/types";

export default function EventDetailPage() {
  const params = useParams<{ id: string }>();
  const eventId = params.id;
  const { user } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!eventId) return;

    const unsubscribe = subscribeToEvent(
      eventId,
      (next) => {
        setEvent(next);
        setLoading(false);
        setError(next ? "" : "Event not found.");
      },
      (err) => {
        console.error(err);
        setError("Failed to load this event.");
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [eventId]);

  async function copyShareLink() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-[var(--muted)] sm:px-6">
        Loading event…
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <p className="text-[var(--danger)]">{error || "Event not found."}</p>
        <Link href="/" className="mt-4 inline-block text-sm font-semibold text-[var(--accent)]">
          Back to events
        </Link>
      </div>
    );
  }

  const soldOut = isSoldOut(event);
  const isOrganizer = user?.uid === event.organizerId;

  return (
    <div>
      <section className="relative isolate h-[42vh] min-h-[280px] overflow-hidden bg-[var(--ink)] sm:h-[48vh]">
        <Image
          src={coverForEvent(event.id)}
          alt=""
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--canvas)] via-black/20 to-black/35" />
      </section>

      <div className="relative mx-auto -mt-20 grid w-full max-w-5xl gap-8 px-4 pb-16 sm:-mt-24 sm:px-6 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="rounded-[2rem] bg-[var(--paper)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <Link
            href="/"
            className="text-sm font-medium text-[var(--muted)] transition hover:text-[var(--ink)]"
          >
            ← All events
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <time className="text-sm font-medium text-[var(--accent)]">
              {formatEventDate(event.dateTime)}
            </time>
            {soldOut ? (
              <span className="rounded-full bg-[var(--danger-soft)] px-3 py-1 text-xs font-semibold text-[var(--danger)]">
                Sold out
              </span>
            ) : null}
          </div>

          <h1 className="font-display mt-3 text-4xl leading-tight tracking-tight text-[var(--ink)] sm:text-5xl">
            {event.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-[var(--ink-soft)]">
            {event.description}
          </p>

          <dl className="mt-8 grid gap-5 border-t border-[var(--line)] pt-6 sm:grid-cols-2">
            <div>
              <dt className="field-label">Location</dt>
              <dd className="text-[var(--ink)]">{event.location}</dd>
            </div>
            <div>
              <dt className="field-label">Organizer</dt>
              <dd className="text-[var(--ink)]">{event.organizerName}</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={copyShareLink} className="btn-ghost text-sm">
              {copied ? "Link copied" : "Copy share link"}
            </button>
            {isOrganizer ? (
              <Link href={`/events/${event.id}/edit`} className="btn-ghost text-sm">
                Edit event
              </Link>
            ) : null}
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <RsvpControls event={event} />
        </div>
      </div>
    </div>
  );
}
