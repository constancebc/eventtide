import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";
import { getFirestoreDb } from "@/lib/firebase";
import type { Event, EventFormData } from "@/types";

function eventsCollection() {
  return collection(getFirestoreDb(), "events");
}

function eventDoc(eventId: string) {
  return doc(getFirestoreDb(), "events", eventId);
}

function mapEvent(id: string, data: Record<string, unknown>): Event {
  return {
    id,
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    location: String(data.location ?? ""),
    dateTime: String(data.dateTime ?? ""),
    maxAttendees: Number(data.maxAttendees ?? 0),
    attendeeCount: Number(data.attendeeCount ?? 0),
    registeredUserIds: Array.isArray(data.registeredUserIds)
      ? (data.registeredUserIds as string[])
      : [],
    organizerId: String(data.organizerId ?? ""),
    organizerName: String(data.organizerName ?? ""),
    organizerEmail: String(data.organizerEmail ?? ""),
    createdAt: String(data.createdAt ?? ""),
    updatedAt: String(data.updatedAt ?? ""),
  };
}

export function subscribeToUpcomingEvents(
  onChange: (events: Event[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const q = query(eventsCollection(), orderBy("dateTime", "asc"));

  return onSnapshot(
    q,
    (snapshot) => {
      const now = Date.now();
      const events = snapshot.docs
        .map((item) => mapEvent(item.id, item.data()))
        .filter((event) => new Date(event.dateTime).getTime() >= now - 60_000);
      onChange(events);
    },
    (error) => onError?.(error),
  );
}

export function subscribeToEvent(
  eventId: string,
  onChange: (event: Event | null) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  return onSnapshot(
    eventDoc(eventId),
    (snapshot) => {
      if (!snapshot.exists()) {
        onChange(null);
        return;
      }
      onChange(mapEvent(snapshot.id, snapshot.data()));
    },
    (error) => onError?.(error),
  );
}

export async function getEventById(eventId: string): Promise<Event | null> {
  const snapshot = await getDoc(eventDoc(eventId));
  if (!snapshot.exists()) return null;
  return mapEvent(snapshot.id, snapshot.data());
}

export async function createEvent(
  form: EventFormData,
  organizer: {
    uid: string;
    displayName: string;
    email: string;
  },
): Promise<string> {
  const now = new Date().toISOString();
  const ref = await addDoc(eventsCollection(), {
    ...form,
    maxAttendees: Number(form.maxAttendees),
    attendeeCount: 0,
    registeredUserIds: [],
    organizerId: organizer.uid,
    organizerName: organizer.displayName,
    organizerEmail: organizer.email,
    createdAt: now,
    updatedAt: now,
    createdAtServer: serverTimestamp(),
  });
  return ref.id;
}

export async function updateEvent(
  eventId: string,
  form: EventFormData,
  organizerId: string,
): Promise<void> {
  const ref = eventDoc(eventId);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    throw new Error("Event not found.");
  }
  if (snapshot.data().organizerId !== organizerId) {
    throw new Error("You can only edit events you created.");
  }

  const currentCount = Number(snapshot.data().attendeeCount ?? 0);
  const nextMax = Number(form.maxAttendees);
  if (nextMax < currentCount) {
    throw new Error(
      `Max attendees cannot be lower than the current registration count (${currentCount}).`,
    );
  }

  await updateDoc(ref, {
    title: form.title,
    description: form.description,
    location: form.location,
    dateTime: form.dateTime,
    maxAttendees: nextMax,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteEvent(
  eventId: string,
  organizerId: string,
): Promise<void> {
  const ref = eventDoc(eventId);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    throw new Error("Event not found.");
  }
  if (snapshot.data().organizerId !== organizerId) {
    throw new Error("You can only delete events you created.");
  }
  await deleteDoc(ref);
}

export async function getEventsCreatedBy(userId: string): Promise<Event[]> {
  const q = query(
    eventsCollection(),
    where("organizerId", "==", userId),
    orderBy("dateTime", "asc"),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => mapEvent(item.id, item.data()));
}

export async function getEventsRegisteredBy(userId: string): Promise<Event[]> {
  const q = query(
    eventsCollection(),
    where("registeredUserIds", "array-contains", userId),
    orderBy("dateTime", "asc"),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => mapEvent(item.id, item.data()));
}

export async function registerForEvent(
  eventId: string,
  user: { uid: string; email: string; displayName: string },
): Promise<void> {
  const db = getFirestoreDb();
  const ref = eventDoc(eventId);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists()) {
      throw new Error("Event not found.");
    }

    const data = snapshot.data();
    const registeredUserIds: string[] = Array.isArray(data.registeredUserIds)
      ? data.registeredUserIds
      : [];
    const attendeeCount = Number(data.attendeeCount ?? 0);
    const maxAttendees = Number(data.maxAttendees ?? 0);

    if (data.organizerId === user.uid) {
      throw new Error("Organizers are already attending their own event.");
    }
    if (registeredUserIds.includes(user.uid)) {
      throw new Error("You are already registered for this event.");
    }
    if (attendeeCount >= maxAttendees) {
      throw new Error("This event is sold out.");
    }

    transaction.update(ref, {
      registeredUserIds: arrayUnion(user.uid),
      attendeeCount: increment(1),
      updatedAt: new Date().toISOString(),
    });
  });

  // Bonus: mock organizer notification (swap for Cloud Functions / email later)
  const eventSnap = await getDoc(ref);
  if (eventSnap.exists()) {
    const event = mapEvent(eventSnap.id, eventSnap.data());
    console.log(
      `[Eventide Notification] Email to organizer ${event.organizerEmail}:`,
      `${user.displayName} (${user.email}) RSVPed for "${event.title}".`,
      `Spots remaining: ${Math.max(event.maxAttendees - event.attendeeCount, 0)}.`,
    );
  }
}

export async function cancelRegistration(
  eventId: string,
  userId: string,
): Promise<void> {
  const db = getFirestoreDb();
  const ref = eventDoc(eventId);

  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists()) {
      throw new Error("Event not found.");
    }

    const data = snapshot.data();
    const registeredUserIds: string[] = Array.isArray(data.registeredUserIds)
      ? data.registeredUserIds
      : [];

    if (!registeredUserIds.includes(userId)) {
      throw new Error("You are not registered for this event.");
    }

    transaction.update(ref, {
      registeredUserIds: arrayRemove(userId),
      attendeeCount: increment(-1),
      updatedAt: new Date().toISOString(),
    });
  });
}

export function isSoldOut(event: Event): boolean {
  return event.attendeeCount >= event.maxAttendees;
}

export function spotsRemaining(event: Event): number {
  return Math.max(event.maxAttendees - event.attendeeCount, 0);
}

export function filterEvents(
  events: Event[],
  keyword: string,
  location: string,
): Event[] {
  const keywordLower = keyword.trim().toLowerCase();
  const locationLower = location.trim().toLowerCase();

  return events.filter((event) => {
    const matchesKeyword =
      !keywordLower ||
      event.title.toLowerCase().includes(keywordLower) ||
      event.description.toLowerCase().includes(keywordLower) ||
      event.organizerName.toLowerCase().includes(keywordLower);

    const matchesLocation =
      !locationLower || event.location.toLowerCase().includes(locationLower);

    return matchesKeyword && matchesLocation;
  });
}
