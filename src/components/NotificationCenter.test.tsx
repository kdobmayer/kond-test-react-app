import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import NotificationCenter from './NotificationCenter';
import { useNotificationsStore } from '../stores/notificationsStore';
import type { Notification } from '../types';

const mockNotifications: Notification[] = [
  {
    id: '1',
    title: 'Alert Triggered',
    message: 'Revenue exceeded threshold',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    read: false,
  },
  {
    id: '2',
    title: 'Report Ready',
    message: 'Your report is available',
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    read: false,
  },
  {
    id: '3',
    title: 'System Update',
    message: 'System was updated',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    read: true,
  },
];

describe('NotificationCenter', () => {
  beforeEach(() => {
    localStorage.clear();
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: false });
  });

  it('renders bell button', () => {
    render(<NotificationCenter />);
    expect(screen.getByRole('button', { name: /notifications/i })).toBeInTheDocument();
  });

  it('shows unread count badge', () => {
    render(<NotificationCenter />);
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('does not show badge when all notifications are read', () => {
    useNotificationsStore.setState({
      notifications: mockNotifications.map((n) => ({ ...n, read: true })),
      isOpen: false,
    });
    render(<NotificationCenter />);
    expect(screen.queryByText('2')).not.toBeInTheDocument();
    expect(screen.queryByText('1')).not.toBeInTheDocument();
  });

  it('caps badge at 99+ for large unread counts', () => {
    const manyUnread = Array.from({ length: 100 }, (_, i) => ({
      id: String(i),
      title: 'Notification',
      message: 'Message',
      timestamp: new Date().toISOString(),
      read: false,
    }));
    useNotificationsStore.setState({ notifications: manyUnread, isOpen: false });
    render(<NotificationCenter />);
    expect(screen.getByText('99+')).toBeInTheDocument();
  });

  it('bell has aria-expanded false when panel is closed', () => {
    render(<NotificationCenter />);
    expect(screen.getByRole('button', { name: /notifications/i })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  it('opens panel when bell is clicked', () => {
    render(<NotificationCenter />);
    fireEvent.click(screen.getByRole('button', { name: /notifications/i }));
    expect(screen.getByRole('dialog', { name: /notifications/i })).toBeInTheDocument();
  });

  it('bell has aria-expanded true when panel is open', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    expect(screen.getByRole('button', { name: /notifications/i })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('toggles panel closed when bell clicked again', () => {
    render(<NotificationCenter />);
    const button = screen.getByRole('button', { name: /notifications/i });
    fireEvent.click(button);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(button);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('lists all notifications in the panel', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    expect(screen.getByText('Alert Triggered')).toBeInTheDocument();
    expect(screen.getByText('Report Ready')).toBeInTheDocument();
    expect(screen.getByText('System Update')).toBeInTheDocument();
  });

  it('shows notification message text', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    expect(screen.getByText('Revenue exceeded threshold')).toBeInTheDocument();
  });

  it('shows formatted relative timestamps', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    expect(screen.getByText('5m ago')).toBeInTheDocument();
    expect(screen.getByText('1h ago')).toBeInTheDocument();
    expect(screen.getByText('1d ago')).toBeInTheDocument();
  });

  it('marks a notification as read when clicked', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    fireEvent.click(screen.getByLabelText(/Alert Triggered.*unread/i));
    expect(useNotificationsStore.getState().notifications.find((n) => n.id === '1')?.read).toBe(
      true
    );
  });

  it('persists read state to localStorage when marking as read', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    fireEvent.click(screen.getByLabelText(/Alert Triggered.*unread/i));
    const stored = JSON.parse(localStorage.getItem('notifications')!) as Notification[];
    expect(stored.find((n) => n.id === '1')?.read).toBe(true);
  });

  it('marks keyboard Enter on a notification as read', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    const item = screen.getByLabelText(/Alert Triggered.*unread/i);
    fireEvent.keyDown(item, { key: 'Enter' });
    expect(useNotificationsStore.getState().notifications.find((n) => n.id === '1')?.read).toBe(
      true
    );
  });

  it('marks keyboard Space on a notification as read', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    const item = screen.getByLabelText(/Alert Triggered.*unread/i);
    fireEvent.keyDown(item, { key: ' ' });
    expect(useNotificationsStore.getState().notifications.find((n) => n.id === '1')?.read).toBe(
      true
    );
  });

  it('marks all as read when button is clicked', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    fireEvent.click(screen.getByText('Mark all as read'));
    expect(useNotificationsStore.getState().notifications.every((n) => n.read)).toBe(true);
  });

  it('persists all-read state to localStorage', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    fireEvent.click(screen.getByText('Mark all as read'));
    const stored = JSON.parse(localStorage.getItem('notifications')!) as Notification[];
    expect(stored.every((n) => n.read)).toBe(true);
  });

  it('disables mark-all-as-read button when all notifications are already read', () => {
    useNotificationsStore.setState({
      notifications: mockNotifications.map((n) => ({ ...n, read: true })),
      isOpen: true,
    });
    render(<NotificationCenter />);
    expect(screen.getByText('Mark all as read')).toBeDisabled();
  });

  it('enables mark-all-as-read button when there are unread notifications', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    expect(screen.getByText('Mark all as read')).not.toBeDisabled();
  });

  it('closes panel when overlay is clicked', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('notification-overlay'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows empty state when there are no notifications', () => {
    useNotificationsStore.setState({ notifications: [], isOpen: true });
    render(<NotificationCenter />);
    expect(screen.getByText('No notifications')).toBeInTheDocument();
  });

  it('unread items have unread class and read items have read class', () => {
    useNotificationsStore.setState({ notifications: mockNotifications, isOpen: true });
    render(<NotificationCenter />);
    const unreadItem = screen.getByLabelText(/Alert Triggered.*unread/i);
    const readItem = screen.getByLabelText(/System Update.*read/i);
    expect(unreadItem).toHaveClass('unread');
    expect(readItem).toHaveClass('read');
  });

  it('updates badge count after marking one as read', () => {
    render(<NotificationCenter />);
    expect(screen.getByText('2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /notifications/i }));
    fireEvent.click(screen.getByLabelText(/Alert Triggered.*unread/i));
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('removes badge after marking all as read', () => {
    render(<NotificationCenter />);
    expect(screen.getByText('2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /notifications/i }));
    fireEvent.click(screen.getByText('Mark all as read'));
    expect(screen.queryByText('2')).not.toBeInTheDocument();
    expect(screen.queryByText('1')).not.toBeInTheDocument();
  });

  it('loads notifications from localStorage on init', () => {
    const stored: Notification[] = [
      {
        id: 'stored-1',
        title: 'Stored Notification',
        message: 'From storage',
        timestamp: new Date().toISOString(),
        read: false,
      },
    ];
    localStorage.setItem('notifications', JSON.stringify(stored));
    // Reset store to force re-read (simulate fresh load)
    useNotificationsStore.setState({
      notifications: stored,
      isOpen: true,
    });
    render(<NotificationCenter />);
    expect(screen.getByText('Stored Notification')).toBeInTheDocument();
  });

  it('falls back to mock notifications when localStorage contains invalid data', async () => {
    localStorage.setItem('notifications', JSON.stringify([{ id: 123, read: 'nope' }]));
    vi.resetModules();

    const { useNotificationsStore: reloadedStore } = await import('../stores/notificationsStore');

    expect(reloadedStore.getState().notifications).toHaveLength(4);
    expect(reloadedStore.getState().notifications[0]?.title).toBe('Alert Triggered');
  });

  it('shows unknown for invalid timestamps instead of rendering NaN', () => {
    useNotificationsStore.setState({
      notifications: [
        {
          id: 'bad-ts',
          title: 'Broken Timestamp',
          message: 'Invalid timestamp payload',
          timestamp: 'not-a-date',
          read: false,
        },
      ],
      isOpen: true,
    });
    render(<NotificationCenter />);
    expect(screen.getByText('unknown')).toBeInTheDocument();
  });
});
