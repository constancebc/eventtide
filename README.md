# Eventide

Full-stack event discovery and ticketing app built with **Next.js**, **React**, **Tailwind CSS**, and **Firebase** (Authentication + Firestore real-time listeners).

Users can sign up / log in, browse and search upcoming events, create and manage their own events, and RSVP with live “Sold Out” updates when capacity is reached.

## Features

### Complete (required)

| Feature | Status |
| --- | --- |
| Email/password sign up, log in, log out | Done |
| Auth-gated event creation & RSVP | Done |
| Responsive event list (title, date/time, location, description, organizer) | Done |
| Keyword + location filter/search | Done |
| Create events (title, date/time, location, description, max attendees) | Done |
| Personal dashboard: hosted events with edit/delete | Done |
| Personal dashboard: upcoming RSVPs | Done |
| RSVP with max-capacity enforcement (transactional) | Done |
| Real-time “Sold Out” on list + detail views (`onSnapshot`) | Done |
| Public shareable event page `/events/{eventId}` | Done |

### Bonus

| Feature | Status |
| --- | --- |
| Organizer email notification on RSVP | Mocked via `console.log` (ready to swap for Cloud Functions) |
| Public event profile / share link | Done (`/events/[id]` + copy link) |

### Incomplete / next steps

- **Real email delivery** — replace the console mock in `src/lib/events.ts` (`registerForEvent`) with a Firebase Cloud Function (e.g. Trigger Email extension or SendGrid).
- **Past events archive** — home currently filters to upcoming events only; add a toggle for past events if needed.
- **Image uploads** — optional cover images via Firebase Storage.
- **Pagination** — fine for demos; add cursor pagination for large catalogs.

## Architecture

```
src/
  app/                  # Next.js App Router pages
    page.tsx            # Discover / browse (live list)
    login|signup/       # Auth
    dashboard/          # Hosted events + RSVPs
    events/
      new/              # Create
      [id]/             # Public detail + live RSVP
      [id]/edit/        # Organizer edit
  components/           # UI building blocks
  context/AuthContext   # Firebase Auth + user profile
  lib/
    firebase.ts         # App / Auth / Firestore init
    events.ts           # CRUD, RSVP transactions, subscriptions
    utils.ts
  types/
```

### Data model (Firestore)

**`users/{uid}`**

- `uid`, `email`, `displayName`, `createdAt`

**`events/{eventId}`**

- `title`, `description`, `location`, `dateTime` (ISO string)
- `maxAttendees`, `attendeeCount`, `registeredUserIds[]`
- `organizerId`, `organizerName`, `organizerEmail`
- `createdAt`, `updatedAt`

RSVP uses a **Firestore transaction** so two users cannot overbook the last seat. List and detail pages subscribe with **`onSnapshot`**, so capacity / Sold Out updates without refresh.

## Setup

### 1. Prerequisites

- Node.js 20+
- A Firebase project with **Email/Password** auth enabled
- Cloud Firestore database created

### 2. Install

```bash
cd eventide
npm install
```

### 3. Environment variables

```bash
cp .env.local.example .env.local
```

Fill in values from Firebase Console → Project settings → Your apps → Web app config.

### 4. Firestore rules & indexes

Deploy the included rules and composite indexes (or paste them in the console):

```bash
# If using Firebase CLI
firebase deploy --only firestore:rules,firestore:indexes
```

Files:

- `firestore.rules` — public read on events; authenticated create/RSVP/edit/delete with ownership + capacity checks
- `firestore.indexes.json` — composite indexes for dashboard queries (`organizerId` + `dateTime`, `registeredUserIds` + `dateTime`)

The first time you open the dashboard, Firestore may show a link in the browser console to create missing indexes — click it if you have not deployed `firestore.indexes.json` yet.

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Demo checklist

1. Sign up two accounts (organizer + attendee).
2. As organizer: create an event with a small max (e.g. 1–2).
3. As attendee: RSVP from the event page; watch the list/detail update live in another tab.
4. Fill capacity → both views show **Sold Out** without refresh.
5. Dashboard shows hosted events (edit/delete) and RSVPs.
6. Open browser console after RSVP to see the mock organizer notification log.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint |

## Tech notes

- **Frontend:** Next.js App Router, client components for Firebase SDK usage
- **Auth:** Firebase Auth email/password; profile docs in `users`
- **Realtime:** Firestore `onSnapshot` on event queries and single-event docs
- **Styling:** Tailwind CSS v4 with a cool slate/teal theme (clarity-first UI)

## Addendum: Future product direction (Clicktide / Clicky)

> Not implemented yet — roadmap only. The current Eventide build remains a general event discovery + RSVP demo.

### Working name
**Clicktide** or **Clicky** — a marketplace for **film shoots**, not general local events.

### Who pays what
- **Signing up is free** for any user (talent and hosts).
- **Hosts** are prompted to pay a **subscription fee** before they can post shoots. A subscribed host can post **as many film shoots as they want per month**.
- Users are **charged per film shoot** (talent / participation side of the marketplace, as productized later).

### How posting works
When a host posts a shoot, they specify **how many of each talent type** they need (e.g. actors, cinematographers, and other crew roles). Capacity is **per talent type**, not a single global attendee cap.

### How RSVPs work
RSVPs require the user to **list their service / talent type** (actor, cinematographer, etc.). Registration fills slots **up to the host’s requested count for that type** — once a type is full, further RSVPs for that type are blocked (other types may still be open).

### Implied next build steps
- Rebrand Eventide → Clicktide/Clicky and film-shoot oriented copy/UI
- Talent-type taxonomy + per-type capacity on events
- RSVP flow that captures service/role and enforces per-type caps
- Host subscription gate (paywall before create/publish)
- Per-shoot charging for users (payments provider TBD)
- Host dashboard views by role fill rates (e.g. actors 3/5, cinematographers 1/2)

### Payments (Stripe)
- Integrate **Stripe** for host subscriptions and per-film-shoot charges.
- Hosts must complete Stripe checkout / subscription before they can publish shoots.
- Store Stripe customer / subscription IDs on the host profile; gate “create event” on an active subscription.

### Local area + email blasts
- After password + account creation on signup, prompt users for their **local area** (city / region) they want film-shoot updates for; save it on the user profile.
- On that same onboarding / profile step, users can:
  - Upload a **profile photo**
  - Opt out of email blasts if they are **only interested in hosting**, not attending — so they are **not** sent “new shoot in your area” emails
- When a host posts a new shoot, send an **email blast** only to users whose local area matches **and** who have **not** opted out of attendee email blasts.
- Email delivery via a transactional provider (e.g. Stripe-adjacent billing emails plus SendGrid / Resend / Firebase Trigger Email) — not just console mocks.

### Shoot schedule (dates & end times)
- Events need a clear **end time** (not only a start date/time).
- Hosts can select **multiple shoot days** on a single posting (multi-day shoots), not just one datetime.
- RSVP / capacity logic should respect the full schedule (all selected days + end times shown on browse and detail views).

### Auth-gated event detail
- Clicking an event from browse/discover should **prompt sign up / log in** if the user is not authenticated.
- Unsigned-in users must **not** be able to open or deep-link into the full event detail page (`/events/{id}` or equivalent) — redirect them to auth first, then optionally return them to the event after login.

### Host ↔ talent communication after RSVP
- Hosts can send **email blasts to RSVPed recipients** with shoot details, call times, location notes, wardrobe, etc.
- After someone RSVPs, their **email appears in the host’s RSVP list** alongside their name (and talent type) so contact info is shared with the host for coordination.
