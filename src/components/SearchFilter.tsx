"use client";

import { FormEvent, useState } from "react";

type SearchFilterProps = {
  keyword: string;
  location: string;
  onSearch: (keyword: string, location: string) => void;
};

export function SearchFilter({
  keyword,
  location,
  onSearch,
}: SearchFilterProps) {
  const [draftKeyword, setDraftKeyword] = useState(keyword);
  const [draftLocation, setDraftLocation] = useState(location);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSearch(draftKeyword.trim(), draftLocation.trim());
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[2rem] border border-[var(--line)] bg-[var(--paper)] p-2 shadow-[var(--shadow-soft)] sm:p-2.5"
    >
      <div className="grid gap-1 sm:grid-cols-[1.2fr_1fr_auto]">
        <label className="rounded-[1.5rem] px-4 py-3 transition hover:bg-[var(--wash)]">
          <span className="field-label mb-1">What</span>
          <input
            type="search"
            name="keyword"
            value={draftKeyword}
            onChange={(e) => setDraftKeyword(e.target.value)}
            placeholder="Search events, hosts, vibes"
            className="w-full bg-transparent text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
          />
        </label>
        <label className="rounded-[1.5rem] border-t border-[var(--line)] px-4 py-3 transition hover:bg-[var(--wash)] sm:border-t-0 sm:border-l">
          <span className="field-label mb-1">Where</span>
          <input
            type="search"
            name="location"
            value={draftLocation}
            onChange={(e) => setDraftLocation(e.target.value)}
            placeholder="City or venue"
            className="w-full bg-transparent text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
          />
        </label>
        <div className="flex items-center justify-end px-2 pb-2 sm:pb-0">
          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] active:scale-[0.98] sm:w-auto"
          >
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
