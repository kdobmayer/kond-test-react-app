import { create } from 'zustand';
import type { Notification } from '../types';

const STORAGE_KEY = 'notifications';

interface NotificationsState {
  notifications: Notification[];
  isOpen: boolean;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  togglePanel: () => void;
  closePanel: () => void;
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    title: 'Alert Triggered',
    message: 'Revenue metric exceeded threshold of $100,000',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    read: false,
  },
  {
    id: '2',
    title: 'Data Source Connected',
    message: 'PostgreSQL database successfully connected',
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    read: false,
  },
  {
    id: '3',
    title: 'Report Generated',
    message: 'Monthly summary report is ready for download',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    read: true,
  },
  {
    id: '4',
    title: 'System Update',
    message: 'Analytics engine updated to version 2.4.1',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    read: true,
  },
];

function isNotification(value: unknown): value is Notification {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.message === 'string' &&
    typeof candidate.timestamp === 'string' &&
    typeof candidate.read === 'boolean'
  );
}

function sanitizeNotifications(value: unknown): Notification[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const notifications = value.filter(isNotification);
  return notifications.length === value.length ? notifications : null;
}

function loadFromStorage(): Notification[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return mockNotifications;
    }

    const notifications = sanitizeNotifications(JSON.parse(stored));
    return notifications ?? mockNotifications;
  } catch {
    return mockNotifications;
  }
}

function saveToStorage(notifications: Notification[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  } catch {
    // localStorage may be unavailable in some environments
  }
}

export const useNotificationsStore = create<NotificationsState>((set, get) => ({
  notifications: loadFromStorage(),
  isOpen: false,
  markAsRead: (id) => {
    const notifications = get().notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    set({ notifications });
    saveToStorage(notifications);
  },
  markAllAsRead: () => {
    const notifications = get().notifications.map((n) => ({ ...n, read: true }));
    set({ notifications });
    saveToStorage(notifications);
  },
  togglePanel: () => set((state) => ({ isOpen: !state.isOpen })),
  closePanel: () => set({ isOpen: false }),
}));

export function useNotifications() {
  const { notifications, isOpen, markAsRead, markAllAsRead, togglePanel, closePanel } =
    useNotificationsStore();
  const unreadCount = notifications.filter((n) => !n.read).length;
  return { notifications, isOpen, unreadCount, markAsRead, markAllAsRead, togglePanel, closePanel };
}
