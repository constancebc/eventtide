export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  dateTime: string;
  maxAttendees: number;
  attendeeCount: number;
  registeredUserIds: string[];
  organizerId: string;
  organizerName: string;
  organizerEmail: string;
  createdAt: string;
  updatedAt: string;
}

export type EventFormData = {
  title: string;
  description: string;
  location: string;
  dateTime: string;
  maxAttendees: number;
};
