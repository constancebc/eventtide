"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { EventCard } from "@/components/EventCard";
import { SearchFilter } from "@/components/SearchFilter";
import { useAuth } from "@/context/AuthContext";
import { filterEvents, subscribeToUpcomingEvents } from "@/lib/events";
import { isFirebaseConfigured } from "@/lib/firebase";
import type { Event } from "@/types";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=2400&q=80";

export default function HomePage() {
  const { user } = useAuth();
  const configured = isFirebaseConfigured();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState(
    configured
      ? ""
      : "Firebase is not configured. Copy .env.local.example to .env.local and add your Firebase web app keys.",
  );
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    if (!configured) {
      return;
    }

    const unsubscribe = subscribeToUpcomingEvents(
      (nextEvents) => {
        setEvents(nextEvents);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error(err);
        setError(
          "Could not load events. Confirm Firebase env vars and Firestore rules.",
        );
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [configured]);

  const filtered = useMemo(
    () => filterEvents(events, keyword, location),
    [events, keyword, location],
  );

  return (
    <div>
      <section className="relative isolate min-h-[88vh] overflow-hidden bg-[var(--ink)] text-white">
        <Image
          src={HERO_IMAGE}
          alt="People gathering under warm event lights"
          fill
          priority
          className="hero-media object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(18,18,18,0.78)_12%,rgba(18,18,18,0.42)_55%,rgba(18,18,18,0.28)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(227,28,95,0.22),transparent_42%)]" />

        <div className="relative mx-auto flex min-h-[88vh] w-full max-w-6xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 sm:pb-20">
          <p className="animate-fade-up font-display text-6xl leading-none tracking-tight sm:text-7xl md:text-8xl">
            Eventide
          </p>
          <h1 className="animate-fade-up-delay mt-5 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
            Gather where it matters.
          </h1>
          <p className="animate-fade-up-delay-2 mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            Discover local evenings, claim your spot in real time, and host
            gatherings people remember.
          </p>
          <div className="animate-fade-up-delay-2 mt-8 flex flex-wrap gap-3">
            {user ? (
              <Link
                href="/events/new"
                className="btn-primary bg-white text-[var(--ink)] hover:bg-[var(--wash)]"
              >
                Host an event
              </Link>
            ) : (
              <Link href="/signup" className="btn-primary">
                Start hosting
              </Link>
            )}
            <a href="#discover" className="btn-secondary border-white text-white hover:bg-white hover:text-[var(--ink)]">
              Browse events
            </a>
          </div>
        </div>
      </section>

      <section
        id="discover"
        className="relative z-10 mx-auto -mt-8 w-full max-w-6xl px-4 sm:-mt-10 sm:px-6"
      >
        <SearchFilter
          keyword={keyword}
          location={location}
          onSearch={(nextKeyword, nextLocation) => {
            setKeyword(nextKeyword);
            setLocation(nextLocation);
            document
              .getElementById("events-results")
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />
      </section>

      <section
        id="events-results"
        className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20"
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              Upcoming
            </p>
            <h2 className="font-display mt-2 text-4xl tracking-tight text-[var(--ink)] sm:text-5xl">
              Events near you
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)]">
            {loading ? "Loading…" : `${filtered.length} experiences`}
          </p>
        </div>

        {error ? (
          <p className="mb-8 rounded-2xl bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]">
            {error}
          </p>
        ) : null}

        {!loading && !error && filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--line-strong)] bg-[var(--paper)] px-6 py-16 text-center">
            <p className="font-display text-3xl text-[var(--ink)]">
              Nothing on the calendar yet
            </p>
            <p className="mx-auto mt-3 max-w-md text-[var(--muted)]">
              Clear your filters, or be the first to publish something worth
              showing up for.
            </p>
            <Link href="/events/new" className="btn-primary mt-6 inline-flex">
              Create an event
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((event, index) => (
              <div
                key={event.id}
                style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
              >
                <EventCard event={event} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
