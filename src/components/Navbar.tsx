"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const links = [
  { href: "/", label: "Discover" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/events/new", label: "Host" },
];

export function Navbar() {
  const { user, profile, loading, logOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const onHome = pathname === "/";

  async function handleLogout() {
    await logOut();
    router.push("/");
  }

  return (
    <header
      className={`sticky top-0 z-50 transition-colors ${
        onHome
          ? "border-b border-transparent bg-[color-mix(in_oklab,var(--paper)_72%,transparent)] backdrop-blur-xl"
          : "border-b border-[var(--line)] bg-[var(--paper)]/95 backdrop-blur-xl"
      }`}
    >
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span
            aria-hidden
            className="grid h-8 w-8 place-items-center rounded-full bg-[var(--accent)] text-sm font-bold text-white shadow-[0_8px_20px_rgba(227,28,95,0.28)] transition group-hover:scale-105"
          >
            E
          </span>
          <span className="font-display text-[1.65rem] leading-none tracking-tight text-[var(--ink)]">
            Eventide
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-[var(--wash)] text-[var(--ink)]"
                    : "text-[var(--ink-soft)] hover:bg-[var(--wash)] hover:text-[var(--ink)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {loading ? (
            <span className="text-sm text-[var(--muted)]">…</span>
          ) : user ? (
            <>
              <span className="hidden max-w-[9rem] truncate text-sm font-medium text-[var(--muted)] lg:inline">
                {profile?.displayName ?? user.email}
              </span>
              <button type="button" onClick={handleLogout} className="btn-ghost text-sm">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-full px-3.5 py-2 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--wash)] sm:inline"
              >
                Log in
              </Link>
              <Link href="/signup" className="btn-primary text-sm">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
