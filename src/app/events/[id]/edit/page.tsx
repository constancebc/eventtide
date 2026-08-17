"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { EventForm } from "@/components/EventForm";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { getEventById, updateEvent } from "@/lib/events";
import { getFirebaseErrorMessage } from "@/lib/utils";
import type { Event, EventFormData } from "@/types";

function EditEventContent() {
  const params = useParams<{ id: string }>();
  const eventId = params.id;
  const { user } = useAuth();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      if (!eventId || !user) return;
      try {
        const next = await getEventById(eventId);
        if (!next) {
          setError("Event not found.");
          return;
        }
        if (next.organizerId !== user.uid) {
          setError("You can only edit events you created.");
          return;
        }
        setEvent(next);
      } catch (err) {
        setError(getFirebaseErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [eventId, user]);

  async function handleSubmit(data: EventFormData) {
    if (!user || !eventId) return;
    await updateEvent(eventId, data, user.uid);
    router.push(`/events/${eventId}`);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-[var(--muted)] sm:px-6">
        Loading event…
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <p className="text-[var(--danger)]">{error || "Unable to edit event."}</p>
        <Link
          href="/dashboard"
          className="mt-4 inline-block text-sm font-semibold text-[var(--accent)]"
        >
          Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href={`/events/${event.id}`}
        className="text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]"
      >
        ← Back to event
      </Link>
      <h1 className="font-display mt-4 text-4xl tracking-tight text-[var(--ink)]">
        Edit event
      </h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Current registrations: {event.attendeeCount}/{event.maxAttendees}
      </p>
      <div className="mt-8 rounded-[2rem] border border-[var(--line)] bg-[var(--paper)] p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <EventForm
          submitLabel="Save changes"
          initialValues={{
            title: event.title,
            description: event.description,
            location: event.location,
            dateTime: event.dateTime,
            maxAttendees: event.maxAttendees,
          }}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}

export default function EditEventPage() {
  return (
    <ProtectedRoute>
      <EditEventContent />
    </ProtectedRoute>
  );
}
