"use client";

import { useRouter } from "next/navigation";
import { EventForm } from "@/components/EventForm";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { createEvent } from "@/lib/events";
import type { EventFormData } from "@/types";

function CreateEventContent() {
  const { user, profile } = useAuth();
  const router = useRouter();

  async function handleSubmit(data: EventFormData) {
    if (!user || !profile) {
      throw new Error("You must be logged in to create an event.");
    }

    const id = await createEvent(data, {
      uid: user.uid,
      displayName: profile.displayName,
      email: profile.email || user.email || "",
    });

    router.push(`/events/${id}`);
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
        Host
      </p>
      <h1 className="font-display mt-2 text-4xl tracking-tight text-[var(--ink)] sm:text-5xl">
        Create an event
      </h1>
      <p className="mt-3 text-[var(--muted)]">
        Publish a gathering with capacity limits and live RSVP tracking.
      </p>
      <div className="mt-8 rounded-[2rem] border border-[var(--line)] bg-[var(--paper)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <EventForm submitLabel="Publish event" onSubmit={handleSubmit} />
      </div>
    </div>
  );
}

export default function CreateEventPage() {
  return (
    <ProtectedRoute>
      <CreateEventContent />
    </ProtectedRoute>
  );
}
