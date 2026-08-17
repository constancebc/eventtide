"use client";

import Image from "next/image";
import Link from "next/link";
import type { Event } from "@/types";
import { isSoldOut, spotsRemaining } from "@/lib/events";
import { coverForEvent } from "@/lib/covers";
import { formatEventDate } from "@/lib/utils";

type EventCardProps = {
  event: Event;
};

export function EventCard({ event }: EventCardProps) {
  const soldOut = isSoldOut(event);
  const remaining = spotsRemaining(event);

  return (
    <Link
      href={`/events/${event.id}`}
      className="group block animate-soft-rise outline-none"
    >
      <article>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--wash)]">
          <Image
            src={coverForEvent(event.id)}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-80" />
          <div className="absolute left-3 top-3">
            {soldOut ? (
              <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[var(--danger)] shadow-sm">
                Sold out
              </span>
            ) : (
              <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[var(--ink)] shadow-sm">
                {remaining} left
              </span>
            )}
          </div>
        </div>

        <div className="pt-3">
          <h3 className="line-clamp-2 text-[1.05rem] font-semibold leading-snug text-[var(--ink)] transition group-hover:text-[var(--accent-deep)]">
            {event.title}
          </h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {formatEventDate(event.dateTime)}
          </p>
          <p className="mt-0.5 truncate text-sm text-[var(--ink-soft)]">
            {event.location}
          </p>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Hosted by{" "}
            <span className="font-medium text-[var(--ink-soft)]">
              {event.organizerName}
            </span>
          </p>
        </div>
      </article>
    </Link>
  );
}
