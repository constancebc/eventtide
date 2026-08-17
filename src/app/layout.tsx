import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Providers } from "@/components/Providers";
import "./globals.css";

const display = Instrument_Serif({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const body = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Eventide — Gather where it matters",
  description:
    "Discover local events, RSVP in real time, and host gatherings that feel unforgettable.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-[var(--line)] bg-[var(--paper)]">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-6">
              <div>
                <p className="font-display text-3xl tracking-tight text-[var(--ink)]">
                  Eventide
                </p>
                <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
                  Local event discovery with the clarity of a great host and the
                  polish of lasting brands.
                </p>
              </div>
              <p className="text-sm text-[var(--muted)]">
                © {new Date().getFullYear()} Eventide
              </p>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
