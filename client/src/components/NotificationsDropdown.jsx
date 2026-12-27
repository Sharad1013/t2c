import { useState, useEffect, useRef, useCallback } from 'react';
import { Bell, Check, AlertCircle, ChevronDown } from 'lucide-react';
import { getNotifications, markNotificationsAsRead } from '../api/notifications';

export default function NotificationsDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unseenCount, setUnseenCount] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const dropdownRef = useRef(null);

  const calculateUnseen = useCallback((items) => {
    const lastSeen = localStorage.getItem('t2c_notifications_last_seen');
    if (!lastSeen) {
      return items.filter((n) => !n.isRead).length;
    }
    const lastSeenDate = new Date(lastSeen).getTime();
    return items.filter((n) => !n.isRead && new Date(n.createdAt).getTime() > lastSeenDate).length;
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await getNotifications();
      if (data.success) {
        const items = data.items || [];
        setNotifications(items);
        setUnseenCount(calculateUnseen(items));
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  }, [calculateUnseen]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const data = await getNotifications();
        if (!ignore && data.success) {
          const items = data.items || [];
          setNotifications(items);
          setUnseenCount(calculateUnseen(items));
        }
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      }
    }

    load();
    const interval = setInterval(load, 30000); // poll every 30 seconds
    return () => {
      ignore = true;
      clearInterval(interval);
    };
  }, [calculateUnseen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationsAsRead([id]);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnseenCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const unreadIds = notifications.filter((n) => !n.isRead).map((n) => n._id);
      if (unreadIds.length === 0) return;

      await markNotificationsAsRead(unreadIds);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnseenCount(0);
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const toggleDropdown = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen) {
      // Mark as seen so bell icon unread indicator disappears once opened,
      // while notifications in the DB remain unread for "Nearby Pickup Requests"
      const now = new Date().toISOString();
      localStorage.setItem('t2c_notifications_last_seen', now);
      setUnseenCount(0);
      setVisibleCount(3);
      fetchNotifications();
    }
  };

  const displayedNotifications = notifications.slice(0, visibleCount);
  const hasMore = notifications.length > visibleCount;
  const unreadItemsCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={toggleDropdown}
        className="relative rounded-lg p-2 text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unseenCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-slate-950">
            {unseenCount > 9 ? '9+' : unseenCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 origin-top-right rounded-xl border border-white/10 bg-slate-900 shadow-2xl shadow-black/50 overflow-hidden z-50 flex flex-col max-h-[80vh]">
          <div className="flex items-center justify-between border-b border-white/10 bg-slate-950/50 px-4 py-3">
            <h3 className="font-semibold text-white">Notifications</h3>
            {unreadItemsCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-t2c-400 hover:bg-white/5"
              >
                <Check className="h-3 w-3" />
                Mark all read
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
                <Bell className="mb-2 h-8 w-8 text-slate-600" />
                <p className="text-sm text-slate-400">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {displayedNotifications.map((notification) => (
                  <div
                    key={notification._id}
                    className={`relative p-4 transition-colors ${
                      !notification.isRead ? 'bg-t2c-500/5' : 'hover:bg-white/5'
                    }`}
                  >
                    {!notification.isRead && (
                      <div className="absolute left-0 top-0 h-full w-1 bg-t2c-500" />
                    )}
                    <div className="flex items-start gap-3">
                      <div className={`mt-0.5 rounded-full p-1.5 ${!notification.isRead ? 'bg-t2c-500/20 text-t2c-400' : 'bg-slate-800 text-slate-400'}`}>
                        <AlertCircle className="h-4 w-4" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className={`text-sm ${!notification.isRead ? 'text-slate-200' : 'text-slate-400'}`}>
                          {notification.message}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(notification.createdAt).toLocaleString(undefined, {
                            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                          })}
                        </p>
                      </div>
                      {!notification.isRead && (
                        <button
                          onClick={() => handleMarkAsRead(notification._id)}
                          className="rounded p-1.5 text-slate-500 hover:bg-white/10 hover:text-white transition-colors"
                          title="Mark as read"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {hasMore && (
            <div className="border-t border-white/5 bg-slate-950/40 p-2.5 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 10)}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-t2c-400 hover:bg-t2c-500/10 hover:text-t2c-300 transition-colors"
              >
                <span>View more</span>
                <span className="text-[10px] text-slate-500">
                  ({notifications.length - visibleCount} remaining)
                </span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
