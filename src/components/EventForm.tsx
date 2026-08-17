"use client";

import { useState, type FormEvent } from "react";
import type { EventFormData } from "@/types";
import { toDateTimeLocalValue } from "@/lib/utils";

type EventFormProps = {
  initialValues?: Partial<EventFormData>;
  submitLabel: string;
  onSubmit: (data: EventFormData) => Promise<void>;
};

const emptyValues: EventFormData = {
  title: "",
  description: "",
  location: "",
  dateTime: "",
  maxAttendees: 20,
};

export function EventForm({
  initialValues,
  submitLabel,
  onSubmit,
}: EventFormProps) {
  const [form, setForm] = useState<EventFormData>({
    ...emptyValues,
    ...initialValues,
    dateTime: initialValues?.dateTime
      ? toDateTimeLocalValue(initialValues.dateTime)
      : "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!form.title.trim() || !form.location.trim() || !form.description.trim()) {
      setError("Please fill in title, location, and description.");
      return;
    }
    if (!form.dateTime) {
      setError("Please choose a date and time.");
      return;
    }
    if (form.maxAttendees < 1) {
      setError("Max attendees must be at least 1.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        ...form,
        title: form.title.trim(),
        location: form.location.trim(),
        description: form.description.trim(),
        dateTime: new Date(form.dateTime).toISOString(),
        maxAttendees: Number(form.maxAttendees),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <label className="block">
        <span className="field-label">Title</span>
        <input
          required
          value={form.title}
          onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
          className="input-field"
          placeholder="Neighborhood jazz night"
        />
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="field-label">Date & time</span>
          <input
            required
            type="datetime-local"
            value={form.dateTime}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, dateTime: e.target.value }))
            }
            className="input-field"
          />
        </label>

        <label className="block">
          <span className="field-label">Max attendees</span>
          <input
            required
            type="number"
            min={1}
            value={form.maxAttendees}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                maxAttendees: Number(e.target.value),
              }))
            }
            className="input-field"
          />
        </label>
      </div>

      <label className="block">
        <span className="field-label">Location</span>
        <input
          required
          value={form.location}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, location: e.target.value }))
          }
          className="input-field"
          placeholder="Riverfront Park, Austin TX"
        />
      </label>

      <label className="block">
        <span className="field-label">Description</span>
        <textarea
          required
          rows={5}
          value={form.description}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, description: e.target.value }))
          }
          className="input-field resize-y"
          placeholder="What should attendees expect?"
        />
      </label>

      {error ? (
        <p className="rounded-xl bg-[var(--danger-soft)] px-3 py-2 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      <button type="submit" disabled={saving} className="btn-primary">
        {saving ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
