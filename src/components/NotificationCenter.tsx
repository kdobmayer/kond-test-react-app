import { useNotifications } from '../stores/notificationsStore';

function formatTimestamp(timestamp: string): string {
  const parsedTimestamp = new Date(timestamp).getTime();
  if (Number.isNaN(parsedTimestamp)) {
    return 'unknown';
  }

  const diffMs = Math.max(0, Date.now() - parsedTimestamp);
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${diffDay}d ago`;
}

export default function NotificationCenter() {
  const { notifications, isOpen, unreadCount, markAsRead, markAllAsRead, togglePanel, closePanel } =
    useNotifications();

  return (
    <div className="notification-center">
      <button
        className="notification-bell"
        onClick={togglePanel}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <span aria-hidden="true">🔔</span>
        {unreadCount > 0 && (
          <span className="notification-badge" aria-hidden="true">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="notification-overlay"
            data-testid="notification-overlay"
            onClick={closePanel}
            aria-hidden="true"
          />
          <div
            className="notification-panel"
            role="dialog"
            aria-label="Notifications"
            aria-modal="true"
          >
            <div className="notification-panel-header">
              <h2 className="notification-panel-title">Notifications</h2>
              <button
                className="notification-mark-all"
                onClick={markAllAsRead}
                disabled={unreadCount === 0}
              >
                Mark all as read
              </button>
            </div>
            <ul className="notification-list" role="list">
              {notifications.length === 0 ? (
                <li className="notification-empty">No notifications</li>
              ) : (
                notifications.map((notification) => (
                  <li
                    key={notification.id}
                    className={`notification-item ${notification.read ? 'read' : 'unread'}`}
                    onClick={() => markAsRead(notification.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        markAsRead(notification.id);
                      }
                    }}
                    aria-label={`${notification.title}: ${notification.message} (${notification.read ? 'read' : 'unread'})`}
                  >
                    {!notification.read && (
                      <span className="notification-unread-dot" aria-hidden="true" />
                    )}
                    <div className="notification-content">
                      <div className="notification-title">{notification.title}</div>
                      <div className="notification-message">{notification.message}</div>
                      <div className="notification-timestamp">
                        {formatTimestamp(notification.timestamp)}
                      </div>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
