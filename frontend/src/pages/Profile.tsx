import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearToken, clearSavedUser, getSavedUser, type UserSession } from '../utils/auth';

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserSession | null>(null);

  useEffect(() => {
    const saved = getSavedUser();
    if (saved) {
      setUser(saved);
    } else {
      // Fallback: try to decode JWT payload
      const token = localStorage.getItem('uththan_token');
      if (!token) return;
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({
          id: payload.id || '',
          name: payload.name || 'ব্যবহারকারী',
          phone: '',
          role: payload.role || 'student',
        });
      } catch {
        setUser({ id: '', name: 'ব্যবহারকারী', phone: '', role: 'student' });
      }
    }
  }, []);

  const handleLogout = () => {
    if (window.confirm('আপনি কি সত্যিই লগআউট করতে চান?')) {
      clearToken();
      clearSavedUser();
      window.location.hash = '#/login';
    }
  };

  const roleLabel: Record<string, string> = {
    student: 'শিক্ষার্থী',
    mentor: 'মেন্টর',
    admin: 'অ্যাডমিন',
  };

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-[#1A6B4A] px-5 pt-10 pb-8 flex flex-col items-center">
        <div className="w-16 h-16 rounded-full bg-white/20 border-2 border-white/50 flex items-center justify-center text-white font-bold text-2xl mb-3">
          {user?.name?.[0] ?? 'ব'}
        </div>
        <h1 className="text-white text-lg font-bold">{user?.name ?? '...'}</h1>
        <span className="text-white/70 text-xs mt-1">
          {user ? roleLabel[user.role] ?? user.role : ''}
        </span>
      </div>

      <div className="px-4 mt-4 flex flex-col gap-3">
        {/* Info card */}
        <div className="bg-white rounded-xl border border-black/5 divide-y divide-black/5">
          <div className="flex justify-between items-center px-4 py-3">
            <span className="text-sm text-[#7A6151]">মোবাইল</span>
            <span className="text-sm text-[#1A1208] font-medium">
              {user?.phone || '—'}
            </span>
          </div>
          <div className="flex justify-between items-center px-4 py-3">
            <span className="text-sm text-[#7A6151]">ভূমিকা</span>
            <span className="text-sm text-[#1A1208] font-medium">
              {user ? roleLabel[user.role] ?? user.role : '—'}
            </span>
          </div>
        </div>

        {/* Notice */}
        <p className="text-[11px] text-[#7A6151] text-center px-4">
          প্রোফাইল তথ্য পরিবর্তন করতে সহায়তা কেন্দ্রে যোগাযোগ করুন।
        </p>

        {/* Help */}
        <button
          onClick={() => navigate('/help')}
          className="w-full bg-white border border-black/10 text-[#1A1208] text-sm py-3 rounded-xl font-medium"
          aria-label="সাহায্য পেতে"
        >
          ❓ সাহায্য ও সাধারণ প্রশ্ন
        </button>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="mt-2 w-full bg-red-50 text-red-600 border border-red-200 text-sm py-3 rounded-xl font-semibold"
          aria-label="লগআউট করুন"
        >
          🚪 লগআউট করুন
        </button>
      </div>
    </div>
  );
}
