import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { getSavedUser } from '../utils/auth';

interface Stats {
  users: number;
  claims: number;
  pendingClaims: number;
  approvedClaims: number;
  mentors: number;
  unreadNotifications: number;
}

interface Claim {
  id: string;
  planName: string;
  amount: string;
  reason: string;
  status: string;
  date: string;
}

interface Mentor {
  id: number;
  name: string;
  subjects: string[];
  bio: string;
  available: boolean;
}

type AdminTab = 'stats' | 'claims' | 'mentors';

export default function Admin() {
  const navigate = useNavigate();
  const user = getSavedUser();
  const [tab, setTab] = useState<AdminTab>('stats');
  const [stats, setStats] = useState<Stats | null>(null);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');

  // Redirect non-admins
  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
    }
  }, [user]);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [statsRes, claimsRes, mentorsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/claims'),
        api.get('/admin/mentors'),
      ]);
      setStats(statsRes.data.stats);
      setClaims(claimsRes.data.claims || []);
      setMentors(mentorsRes.data.mentors || []);
    } catch (err: any) {
      if (err?.response?.status === 403) {
        navigate('/');
      }
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClaimAction = async (claimId: string, status: 'অনুমোদিত' | 'প্রত্যাখ্যাত') => {
    try {
      await api.patch(`/admin/claims/${claimId}`, { status });
      setClaims(prev => prev.map(c => c.id === claimId ? { ...c, status } : c));
      setActionMsg(`দাবি ${status} হয়েছে`);
      setTimeout(() => setActionMsg(''), 3000);
    } catch (err) {
      alert('কাজ সম্পন্ন করা যায়নি');
    }
  };

  const handleToggleMentor = async (mentor: Mentor) => {
    try {
      await api.patch(`/admin/mentors/${(mentor as any)._id || mentor.id}/availability`, {
        available: !mentor.available
      });
      setMentors(prev => prev.map(m =>
        (m.id === mentor.id) ? { ...m, available: !m.available } : m
      ));
    } catch (err) {
      alert('মেন্টর আপডেট করা যায়নি');
    }
  };

  const statusColor = (status: string) => {
    if (status === 'অনুমোদিত') return 'bg-[#E3F4EC] text-[#1A6B4A]';
    if (status === 'প্রত্যাখ্যাত') return 'bg-[#FAE8EA] text-[#B83040]';
    return 'bg-amber-100 text-amber-700';
  };

  const TABS: { key: AdminTab; label: string; icon: string }[] = [
    { key: 'stats', label: 'ড্যাশবোর্ড', icon: '📊' },
    { key: 'claims', label: 'দাবিসমূহ', icon: '🏥' },
    { key: 'mentors', label: 'মেন্টর', icon: '🎓' },
  ];

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-[#1A1208] px-6 pt-12 pb-6 rounded-b-[2rem] shadow-md">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-2xl">⚙️</span>
          <h1 className="text-white text-xl font-bold tracking-tight">অ্যাডমিন প্যানেল</h1>
        </div>
        <p className="text-stone-400 text-xs font-semibold">
          প্ল্যাটফর্ম পরিচালনা ও পর্যালোচনা
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-4 mt-4 bg-stone-200/50 mx-4 p-1 rounded-xl">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              tab === t.key
                ? 'bg-[#1A1208] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-800'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Toast Message */}
      {actionMsg && (
        <div className="mx-4 mt-3 bg-[#E3F4EC] border border-[#1A6B4A]/20 text-[#1A6B4A] text-xs font-bold px-4 py-2.5 rounded-xl">
          ✓ {actionMsg}
        </div>
      )}

      <div className="px-4 mt-4">
        {loading ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-stone-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* Stats Tab */}
            {tab === 'stats' && stats && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'মোট ব্যবহারকারী', value: stats.users, icon: '👥', color: 'bg-[#E4EEF9] text-[#1558A0]' },
                    { label: 'মোট মেন্টর', value: stats.mentors, icon: '🎓', color: 'bg-[#EEEAFC] text-[#5A3E9B]' },
                    { label: 'অনুমোদিত দাবি', value: stats.approvedClaims, icon: '✅', color: 'bg-[#E3F4EC] text-[#1A6B4A]' },
                    { label: 'পেন্ডিং দাবি', value: stats.pendingClaims, icon: '⏳', color: 'bg-amber-100 text-amber-700' },
                  ].map(card => (
                    <div key={card.label} className={`${card.color} rounded-2xl p-4 border border-black/5 shadow-sm`}>
                      <div className="text-2xl mb-1">{card.icon}</div>
                      <div className="text-2xl font-extrabold">{card.value}</div>
                      <div className="text-[10px] font-bold opacity-80 mt-0.5">{card.label}</div>
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-2xl p-4 border border-black/5 shadow-sm">
                  <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wide mb-3">
                    দ্রুত পরিসংখ্যান
                  </p>
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-stone-600 font-medium">মোট বিমা দাবি</span>
                      <span className="font-bold text-[#1A1208]">{stats.claims}টি</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-stone-600 font-medium">অপঠিত নোটিফিকেশন</span>
                      <span className="font-bold text-[#C96A18]">{stats.unreadNotifications}টি</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-stone-600 font-medium">অনুমোদনের হার</span>
                      <span className="font-bold text-[#1A6B4A]">
                        {stats.claims > 0
                          ? `${Math.round((stats.approvedClaims / stats.claims) * 100)}%`
                          : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Claims Tab */}
            {tab === 'claims' && (
              <div className="flex flex-col gap-3">
                {claims.length === 0 ? (
                  <p className="text-center text-stone-400 text-sm py-10">কোনো দাবি পাওয়া যায়নি</p>
                ) : (
                  claims.map((claim) => (
                    <div key={claim.id} className="bg-white rounded-2xl border border-black/5 shadow-sm p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-xs font-bold text-[#1A1208]">{claim.planName}</p>
                          <p className="text-[10px] text-stone-500 font-semibold">{claim.id} · {claim.date}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColor(claim.status)}`}>
                          {claim.status}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 font-medium mb-1">কারণ: {claim.reason}</p>
                      <p className="text-sm font-extrabold text-[#C96A18] mb-3">{claim.amount}</p>
                      {claim.status === 'পেন্ডিং' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleClaimAction(claim.id, 'অনুমোদিত')}
                            className="flex-1 py-2 bg-[#1A6B4A] text-white text-xs font-bold rounded-xl transition-colors hover:bg-[#145838] active:scale-95"
                          >
                            ✓ অনুমোদন করুন
                          </button>
                          <button
                            onClick={() => handleClaimAction(claim.id, 'প্রত্যাখ্যাত')}
                            className="flex-1 py-2 bg-[#FAE8EA] text-[#B83040] border border-[#f7cfd3] text-xs font-bold rounded-xl transition-colors hover:bg-[#f7cfd3] active:scale-95"
                          >
                            ✗ প্রত্যাখ্যান করুন
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Mentors Tab */}
            {tab === 'mentors' && (
              <div className="flex flex-col gap-3">
                {mentors.length === 0 ? (
                  <p className="text-center text-stone-400 text-sm py-10">কোনো মেন্টর নেই</p>
                ) : (
                  mentors.map((mentor) => (
                    <div key={mentor.id} className="bg-white rounded-2xl border border-black/5 shadow-sm p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-sm font-bold text-[#1A1208]">{mentor.name}</p>
                          <p className="text-[10px] text-stone-500 font-semibold mt-0.5">
                            {(mentor.subjects || []).join(', ')}
                          </p>
                        </div>
                        <button
                          onClick={() => handleToggleMentor(mentor)}
                          className={`text-[10px] font-bold px-3 py-1 rounded-full border transition-all ${
                            mentor.available
                              ? 'bg-[#E3F4EC] text-[#1A6B4A] border-[#bfe3d3]'
                              : 'bg-stone-100 text-stone-500 border-stone-200'
                          }`}
                        >
                          {mentor.available ? '🟢 উপলব্ধ' : '⭕ অনুপলব্ধ'}
                        </button>
                      </div>
                      <p className="text-[11px] text-stone-500 font-medium leading-relaxed">{mentor.bio}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
