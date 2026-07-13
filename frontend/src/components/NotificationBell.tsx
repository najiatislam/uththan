import { useEffect, useState } from 'react';
import api from '../api';

interface Notification {
  _id?: string;
  id?: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  timestamp: string;
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);

  const fetchNotifications = () => {
    api.get('/notifications')
      .then((res) => {
        setNotifications(res.data.notifications || []);
      })
      .catch((err) => console.error('Error fetching notifications:', err));
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleReadAll = () => {
    api.patch('/notifications/read-all')
      .then(() => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      })
      .catch((err) => console.error('Error marking notifications as read:', err));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      {/* Bell Icon Trigger */}
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 text-white hover:bg-white/10 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-white/20"
        aria-label={`নোটিফিকেশন, ${unreadCount}টি অপঠিত বার্তা`}
      >
        <span className="text-xl">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 bg-red-500 text-white text-[8px] font-extrabold px-1 rounded-full min-w-4 h-4 flex items-center justify-center border border-white">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-black/10 shadow-xl overflow-hidden z-50 animate-fade-in-down">
          {/* Header */}
          <div className="bg-[#1A6B4A] px-4 py-3 flex justify-between items-center">
            <span className="text-white text-xs font-bold">নোটিফিকেশন</span>
            {unreadCount > 0 && (
              <button
                onClick={handleReadAll}
                className="text-[10px] text-emerald-100 hover:text-white underline font-medium"
              >
                সব পড়া হয়েছে চিহ্নিত করুন
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-60 overflow-y-auto divide-y divide-stone-100">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-xs text-stone-400 font-semibold">
                কোনো নোটিফিকেশন নেই
              </div>
            ) : (
              notifications.map((n, idx) => (
                <div
                  key={n._id || n.id || idx}
                  className={`p-3 text-left transition-colors ${
                    n.read ? 'bg-white' : 'bg-[#E3F4EC]/30'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-xs mt-0.5">
                      {n.type === 'claim' ? '🏥' : '📢'}
                    </span>
                    <div className="flex-1">
                      <p className={`text-xs ${n.read ? 'text-[#3A3020]' : 'text-[#1A1208] font-bold'}`}>
                        {n.title}
                      </p>
                      <p className="text-[10px] text-stone-500 mt-0.5 leading-snug font-medium">
                        {n.message}
                      </p>
                      <p className="text-[8px] text-stone-400 mt-1 font-semibold">
                        {new Date(n.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}{' '}
                        {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
