import { useEffect, useState } from 'react';
import { getPlans, getActivePlan, getClaims, buyPlan, submitClaim } from '../api';
import SkeletonCard from '../components/SkeletonCard';

interface Plan {
  id: number;
  name: string;
  premium: string;
  coverage: string;
  description: string;
  features: string[];
}

interface ActivePlan {
  id: number;
  name: string;
  coverage: string;
  status: 'সক্রিয়' | 'পেন্ডিং';
  startDate: string;
  premiumPaid: string;
}

interface Claim {
  id: string;
  planId: number;
  planName: string;
  amount: string;
  reason: string;
  status: 'পেন্ডিং' | 'অনুমোদিত' | 'প্রত্যাখ্যাত';
  date: string;
}

export default function Surokkha() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [activePlan, setActivePlan] = useState<ActivePlan | null>(null);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Claim Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [claimAmount, setClaimAmount] = useState('');
  const [claimReason, setClaimReason] = useState('');
  const [claimFile, setClaimFile] = useState<File | null>(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = () => {
    setLoading(true);
    Promise.all([getPlans(), getActivePlan(), getClaims()])
      .then(([plansRes, activeRes, claimsRes]) => {
        setPlans(plansRes.data.plans);
        setActivePlan(activeRes.data.activePlan);
        setClaims(claimsRes.data.claims);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching insurance data:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBuyPlan = (planId: number) => {
    if (window.confirm('আপনি কি এই ক্ষুদ্র-বিমা স্কিমটি চালু করতে চান?')) {
      buyPlan(planId)
        .then(() => {
          fetchData();
        })
        .catch((err) => console.error('Error buying plan:', err));
    }
  };

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePlan) return;
    if (!claimAmount.trim() || !claimReason.trim()) {
      setFormError('সবগুলো ফিল্ড পূরণ করুন');
      return;
    }
    
    setFormError('');
    setSubmitting(true);

    const formData = new FormData();
    formData.append('reason', claimReason);
    formData.append('planId', String(activePlan.id));
    formData.append('amount', claimAmount);
    if (claimFile) formData.append('document', claimFile);
    
    submitClaim(activePlan.id, claimAmount, claimReason)
      .then(() => {
        setClaimAmount('');
        setClaimReason('');
        setClaimFile(null);
        setIsFormOpen(false);
        setSubmitting(false);
        // Refresh claims
        getClaims().then(res => setClaims(res.data.claims));
      })
      .catch((err) => {
        console.error('Error submitting claim:', err);
        setFormError('দাবি সাবমিট করতে ত্রুটি হয়েছে। আবার চেষ্টা করুন।');
        setSubmitting(false);
      });
  };

  return (
    <div className="pb-24">
      {/* Header Banner */}
      <div className="bg-[#1A6B4A] px-6 pt-12 pb-6 rounded-b-[2rem] shadow-md">
        <h1 className="text-white text-2xl font-bold tracking-tight">সুরক্ষা ক্ষুদ্র-বিমা</h1>
        <p className="text-emerald-100/80 text-xs mt-1 font-semibold">
          অসুস্থতা ও আপদকালীন সময়ে আপনার পরিবারের আর্থিক নিরাপত্তা
        </p>
      </div>

      <div className="px-4 mt-5 flex flex-col gap-5">
        {loading ? (
          <div className="flex flex-col gap-5 pt-2">
            <SkeletonCard lines={3} />
            <SkeletonCard lines={3} />
            <SkeletonCard lines={2} />
          </div>
        ) : (
          <>
            {/* Active Plan Dashboard */}
            {activePlan ? (
              <div className="bg-white rounded-2xl p-5 border border-black/5 shadow-xs relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#FAE8EA] rounded-full translate-x-8 -translate-y-8 opacity-40" />
                <div className="flex justify-between items-start relative z-10">
                  <div>
                    <span className="text-[10px] font-extrabold tracking-wider bg-emerald-100 text-emerald-700 border border-emerald-250 px-2 py-0.5 rounded-md">
                      🛡️ {activePlan.status}
                    </span>
                    <h2 className="font-extrabold text-[#1A1208] text-base mt-2.5">
                      {activePlan.name}
                    </h2>
                    <p className="text-xs text-stone-400 mt-1 font-medium">
                      শুরু: {activePlan.startDate}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-stone-500 font-bold">কভারেজ সীমা</p>
                    <p className="text-lg font-black text-[#1A6B4A]">{activePlan.coverage}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-stone-100 flex justify-between items-center text-xs font-semibold">
                  <div>
                    <p className="text-[10px] text-stone-400 font-bold">জমা কৃত প্রিমিয়াম</p>
                    <p className="text-stone-700 font-extrabold mt-0.5">{activePlan.premiumPaid}</p>
                  </div>
                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="bg-[#B83040] hover:bg-[#962330] text-white font-extrabold px-4 py-2 rounded-xl transition-all shadow-sm active:scale-95 text-[11px]"
                  >
                    বিমা দাবি উত্থাপন
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-5 border border-dashed border-[#B83040]/40 text-center shadow-xs">
                <p className="text-2xl">🛡️</p>
                <h3 className="text-sm font-bold text-stone-700 mt-2">কোনো বিমা স্কিম সক্রিয় নেই</h3>
                <p className="text-[11px] text-stone-400 mt-1">ভবিষ্যৎ আপদ মোকাবেলায় নিচের যেকোনো একটি স্কিম চালু করুন।</p>
              </div>
            )}

            {/* Claim Submission Wizard Modal */}
            {isFormOpen && activePlan && (
              <div className="fixed inset-0 bg-black/60 flex items-end justify-center z-50 animate-fade-in p-4">
                <div className="bg-white w-full max-w-sm rounded-t-[2rem] p-6 shadow-2xl animate-slide-up border-t border-stone-200">
                  <div className="flex justify-between items-center pb-3 border-b border-stone-150">
                    <h3 className="font-bold text-[#1A1208] text-base">বিমা দাবি আবেদন ফরম</h3>
                    <button
                      onClick={() => setIsFormOpen(false)}
                      className="text-stone-400 hover:text-stone-600 font-bold text-lg p-1"
                    >
                      ✕
                    </button>
                  </div>

                  <form onSubmit={handleClaimSubmit} className="mt-4 flex flex-col gap-4 text-left">
                    {formError && (
                      <p className="text-xs text-[#B83040] bg-[#FAE8EA] p-2 rounded-lg font-bold">
                        ⚠️ {formError}
                      </p>
                    )}

                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                        বিমার নাম
                      </label>
                      <input
                        type="text"
                        disabled
                        value={activePlan.name}
                        className="w-full bg-stone-100 border border-stone-200 rounded-xl py-2 px-3 text-xs font-semibold text-stone-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                        দাবিকৃত টাকার পরিমাণ (৳)
                      </label>
                      <input
                        type="text"
                        placeholder="উদাঃ ৪৫০০"
                        value={claimAmount}
                        onChange={(e) => setClaimAmount(e.target.value)}
                        className="w-full border border-stone-200 focus:border-[#B83040] focus:outline-none rounded-xl py-2 px-3 text-xs font-semibold text-stone-700"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                        দাবির কারণ ও হাসপাতালের বিবরণ
                      </label>
                      <textarea
                        rows={3}
                        placeholder="অসুস্থতা, হাসপাতালে ভর্তি বা চিকিৎসার বিবরণ লিখুন..."
                        value={claimReason}
                        onChange={(e) => setClaimReason(e.target.value)}
                        className="w-full border border-stone-200 focus:border-[#B83040] focus:outline-none rounded-xl py-2 px-3 text-xs font-semibold text-stone-700 resize-none"
                      />
                    </div>

                    {/* File upload */}
                    <div>
                      <label
                        htmlFor="claim-file"
                        className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1"
                      >
                        📎 হাসপাতালের বিল / প্রেসক্রিপশন (ঐচ্ছিক)
                      </label>
                      <input
                        id="claim-file"
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(e) => setClaimFile(e.target.files?.[0] ?? null)}
                        className="w-full text-xs text-[#7A6151] file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-[#E3F4EC] file:text-[#1A6B4A] file:text-xs file:font-medium"
                        aria-label="দলিল আপলোড করুন"
                      />
                      {claimFile && (
                        <p className="text-[11px] text-[#1A6B4A] mt-1">✓ {claimFile.name}</p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="bg-[#B83040] hover:bg-[#962330] text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1 active:scale-98 mt-2"
                    >
                      {submitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>সাবমিট হচ্ছে...</span>
                        </>
                      ) : (
                        <span>আবেদন জমা দিন</span>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Claims History */}
            {claims.length > 0 && (
              <div>
                <p className="text-xs font-bold text-[#7A6151] uppercase tracking-widest px-1 mb-3">
                  দাবির ইতিহাস (Claims)
                </p>
                <div className="flex flex-col gap-3">
                  {claims.map((claim) => {
                    const statusColors = {
                      'অনুমোদিত': 'bg-[#E3F4EC] text-[#1A6B4A] border-[#bfe3d3]',
                      'পেন্ডিং': 'bg-[#FFF8E7] text-[#B57C00] border-[#fceab6]',
                      'প্রত্যাখ্যাত': 'bg-[#FAE8EA] text-[#B83040] border-[#f7cfd3]',
                    };
                    const colorClass = statusColors[claim.status] || 'bg-stone-100 text-stone-600';
                    return (
                      <div key={claim.id} className="bg-white rounded-xl p-4 border border-black/5 shadow-xs">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-xs font-extrabold text-stone-700">{claim.planName}</p>
                            <p className="text-[10px] text-stone-400 mt-0.5">ID: {claim.id} | তারিখ: {claim.date}</p>
                          </div>
                          <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded border ${colorClass}`}>
                            {claim.status}
                          </span>
                        </div>
                        <div className="mt-3 flex justify-between items-center text-xs">
                          <p className="text-stone-500 font-medium leading-relaxed italic">
                            "{claim.reason}"
                          </p>
                          <p className="font-black text-stone-800 text-right">{claim.amount}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Available Plans */}
            <div>
              <p className="text-xs font-bold text-[#7A6151] uppercase tracking-widest px-1 mb-3">
                উপলব্ধ ক্ষুদ্র-বিমা স্কিমসমূহ
              </p>
              <div className="flex flex-col gap-4">
                {plans.map((p) => {
                  const isOwned = activePlan?.id === p.id;
                  return (
                    <div key={p.id} className="bg-white rounded-2xl p-5 border border-black/5 shadow-sm">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-extrabold text-[#1A1208] text-base">{p.name}</h3>
                          <p className="text-xs text-[#B83040] font-bold mt-1">{p.premium}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] text-stone-400 font-bold uppercase">সর্বোচ্চ কভারেজ</p>
                          <p className="text-sm font-black text-stone-700">{p.coverage}</p>
                        </div>
                      </div>

                      <p className="text-xs text-stone-500 mt-2.5 font-medium leading-relaxed">
                        {p.description}
                      </p>

                      <div className="mt-3 pt-3 border-t border-stone-100">
                        <ul className="flex flex-col gap-1.5">
                          {p.features.map((feature, idx) => (
                            <li key={idx} className="flex gap-2 text-[11px] text-stone-600 font-bold">
                              <span className="text-[#B83040] font-black">•</span>
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {!isOwned && (
                        <button
                          onClick={() => handleBuyPlan(p.id)}
                          className="w-full bg-[#1A6B4A] hover:bg-[#124d35] text-white text-xs font-extrabold py-2.5 rounded-xl transition-all shadow-xs mt-4 active:scale-95"
                        >
                          স্কিম চালু করুন
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
