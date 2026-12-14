import type { Session, User } from '@supabase/supabase-js';

export const DEMO_ACCOUNT = {
  id: 'demo-user-maps-0001',
  email: 'maps@gmail.com',
  password: '123',
  role: 'student',
  fullName: 'Maps (Demo User)',
} as const;

const DEMO_SESSION_KEY = 'nust_demo_session';
const DEMO_BOOKINGS_KEY = 'nust_demo_bookings';

export interface DemoRoom {
  id: string;
  name: string;
  capacity: number;
  type: string;
  status: 'available' | 'in-use' | 'maintenance';
  description: string;
}

export interface DemoBooking {
  id: string;
  user_id: string;
  room_id: string;
  date: string;
  time_slot: string;
  status: 'confirmed' | 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  purpose: string;
  created_at: string;
  rooms: {
    id: string;
    name: string;
    type: string;
    status: string;
  };
}

export const DEMO_ROOMS: DemoRoom[] = [
  {
    id: 'demo-room-1',
    name: 'Software Dev Lab A',
    capacity: 30,
    type: 'Workstation',
    status: 'available',
    description: 'High-performance software engineering workstations',
  },
  {
    id: 'demo-room-2',
    name: 'Innovation Studio 1',
    capacity: 12,
    type: 'Room',
    status: 'available',
    description: 'Collaborative ideation and prototyping studio',
  },
  {
    id: 'demo-room-3',
    name: 'AI & Data Science Lab',
    capacity: 20,
    type: 'Workstation',
    status: 'available',
    description: 'GPU-equipped workstations for AI/ML development',
  },
  {
    id: 'demo-room-4',
    name: 'Boardroom & Pitch Room',
    capacity: 16,
    type: 'Room',
    status: 'available',
    description: 'Presentation and team meeting room',
  },
];

export const isDemoCredentials = (email: string, password: string): boolean => {
  return (
    email.trim().toLowerCase() === DEMO_ACCOUNT.email.toLowerCase() &&
    password === DEMO_ACCOUNT.password
  );
};

export const createDemoAuthSession = (): { user: User; session: Session } => {
  const now = new Date().toISOString();
  const user: User = {
    id: DEMO_ACCOUNT.id,
    aud: 'authenticated',
    role: 'authenticated',
    email: DEMO_ACCOUNT.email,
    email_confirmed_at: now,
    phone: '',
    confirmed_at: now,
    last_sign_in_at: now,
    app_metadata: { provider: 'email', providers: ['email'], demo: true },
    user_metadata: {
      full_name: DEMO_ACCOUNT.fullName,
      role: DEMO_ACCOUNT.role,
      is_demo: true,
    },
    identities: [],
    created_at: now,
    updated_at: now,
  };

  const session: Session = {
    access_token: 'demo-access-token',
    refresh_token: 'demo-refresh-token',
    expires_in: 86400,
    expires_at: Math.floor(Date.now() / 1000) + 86400,
    token_type: 'bearer',
    user,
  };

  return { user, session };
};

export const saveDemoSession = (): { user: User; session: Session } => {
  const authData = createDemoAuthSession();
  try {
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(authData));
  } catch (error) {
    console.error('Failed to save demo session:', error);
  }
  return authData;
};

export const loadDemoSession = (): { user: User; session: Session } | null => {
  try {
    const raw = localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.user?.email === DEMO_ACCOUNT.email) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

export const clearDemoSession = (): void => {
  try {
    localStorage.removeItem(DEMO_SESSION_KEY);
  } catch (error) {
    console.error('Failed to clear demo session:', error);
  }
};

export const getDemoBookings = (): DemoBooking[] => {
  try {
    const raw = localStorage.getItem(DEMO_BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const addDemoBooking = (input: {
  roomId: string;
  roomName: string;
  date: string;
  timeSlot: string;
  purpose: string;
}): DemoBooking => {
  const matchedRoom = DEMO_ROOMS.find((r) => r.id === input.roomId || r.name === input.roomName);
  const newBooking: DemoBooking = {
    id: `demo-booking-${Date.now()}`,
    user_id: DEMO_ACCOUNT.id,
    room_id: input.roomId,
    date: input.date,
    time_slot: input.timeSlot,
    status: 'confirmed',
    purpose: input.purpose,
    created_at: new Date().toISOString(),
    rooms: {
      id: input.roomId,
      name: input.roomName || matchedRoom?.name || 'Technovation Room',
      type: matchedRoom?.type || 'Room',
      status: matchedRoom?.status || 'available',
    },
  };

  const existing = getDemoBookings();
  localStorage.setItem(DEMO_BOOKINGS_KEY, JSON.stringify([newBooking, ...existing]));
  return newBooking;
};

export const cancelDemoBooking = (bookingId: string): void => {
  const updated = getDemoBookings().map((b) =>
    b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
  );
  localStorage.setItem(DEMO_BOOKINGS_KEY, JSON.stringify(updated));
};
