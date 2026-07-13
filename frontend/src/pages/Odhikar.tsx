import { useEffect, useState } from 'react';
import { getRights } from '../api';
import SkeletonCard from '../components/SkeletonCard';

interface Right {
  id: number;
  title: string;
  category: 'অধিকার' | 'কোটা' | 'কল্যাণ স্কিম';
  banglaCategory: string;
  description: string;
  details: string[];
  link?: string;
}

const categories = [
  { label: 'সব', value: '' },
  { label: 'অধিকার', value: 'অধিকার' },
  { label: 'কোটা সুবিধা', value: 'কোটা' },
  { label: 'কল্যাণ স্কিম', value: 'কল্যাণ স্কিম' },
];

export default function Odhikar() {
  const [rights, setRights] = useState<Right[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRights = (cat: string, query: string) => {
    setLoading(true);
    getRights(cat || undefined, query || undefined)
      .then((res) => {
        setRights(res.data.rights);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching rights:', err);
        setLoading(false);
      });
  };

  const handleShare = async (right: Right) => {
    const shareData = {
      title: right.title,
      text: `${right.title}\n\n${right.description}\n\nদাবি: ${right.details.slice(0,2).join('; ')}\n
উত্থান অ্যাপ থেকে`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled — do nothing
      }
    } else {
      await navigator.clipboard.writeText(`${right.title}\n${right.description}`);
      alert('তথ্য কপি করা হয়েছে!');
    }
  };

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      fetchRights(selectedCat, searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [selectedCat, searchQuery]);

  return (
    <div className="pb-24">
      {/* Header Banner */}
      <div className="bg-[#1A6B4A] px-6 pt-12 pb-6 rounded-b-[2rem] shadow-md">
        <h1 className="text-white text-2xl font-bold tracking-tight">অধিকার ও সরকারি তথ্য</h1>
        <p className="text-emerald-100/80 text-xs mt-1 font-semibold">
          দলিত ও অনগ্রসর জনগোষ্ঠীর অধিকার ও সরকারি সুযোগ-সুবিধা পোর্টাল
        </p>
      </div>

      <div className="px-4 mt-5 flex flex-col gap-4">
        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            placeholder="সার্চ করুন (উদাঃ কোটা, ভাতা, সংবিধান)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-stone-200 rounded-xl py-3 pl-10 pr-4 text-xs font-bold focus:outline-none focus:border-[#1A6B4A] shadow-sm text-stone-800 placeholder-stone-400"
          />
          <span className="absolute left-3.5 top-3.5 text-stone-400 text-sm">🔍</span>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-3 text-stone-400 text-xs font-bold hover:text-stone-600"
            >
              মুছুন
            </button>
          )}
        </div>

        {/* Category Chips */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <button
              key={cat.label}
              onClick={() => { setSelectedCat(cat.value); setExpandedId(null); }}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border shadow-sm ${
                selectedCat === cat.value
                  ? 'bg-[#1558A0] border-[#1558A0] text-white'
                  : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Info Cards */}
        {loading ? (
          <div className="flex flex-col gap-3">
            <SkeletonCard lines={3} />
            <SkeletonCard lines={3} />
            <SkeletonCard lines={2} />
          </div>
        ) : rights.length > 0 ? (
          <div className="flex flex-col gap-3">
            {rights.map((item) => {
              const isExpanded = expandedId === item.id;
              const catColors: Record<string, string> = {
                'অধিকার': 'bg-[#E4EEF9] text-[#1558A0] border-[#c7dcf2]',
                'কোটা': 'bg-[#FFF8E7] text-[#B57C00] border-[#fceab6]',
                'কল্যাণ স্কিম': 'bg-[#F2EDFC] text-[#5A3E9B] border-[#ded2f7]',
              };
              const themeColor = catColors[item.category] || 'bg-stone-100 text-stone-600';

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl border transition-all duration-200 shadow-xs overflow-hidden ${
                    isExpanded ? 'border-[#1558A0] shadow-sm' : 'border-black/5 hover:border-stone-300'
                  }`}
                >
                  <div
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="p-4 cursor-pointer"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className={`text-[9px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded border ${themeColor}`}>
                        {item.banglaCategory}
                      </span>
                      <span className="text-stone-400 text-xs font-semibold">
                        {isExpanded ? '▲' : '▼'}
                      </span>
                    </div>

                    <h2 className="font-bold text-[#1A1208] text-base mt-2.5 leading-snug">
                      {item.title}
                    </h2>
                    
                    <p className="text-xs text-stone-500 mt-2 font-medium leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {isExpanded && (
                    <div className="bg-[#FAFBFB] border-t border-stone-100 p-4">
                      <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2">
                        গুরুত্বপূর্ণ তথ্যাবলী ও আবেদন প্রক্রিয়া:
                      </p>
                      <ul className="flex flex-col gap-2">
                        {item.details.map((detail, idx) => (
                          <li key={idx} className="flex gap-2.5 text-xs text-stone-700 leading-relaxed font-semibold">
                            <span className="text-[#1558A0] mt-0.5">•</span>
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>

                      {item.link && (
                        <div className="mt-4 pt-3 border-t border-stone-200/60">
                          <a
                            href={item.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[#1558A0] hover:underline font-bold"
                          >
                            🔗 সমাজসেবা অধিদপ্তরের লিংক দেখুন
                          </a>
                        </div>
                      )}

                      <button
                        onClick={(e) => { e.stopPropagation(); handleShare(item); }}
                        className="mt-3 flex items-center gap-1 text-[11px] text-[#1558A0] font-medium"
                        aria-label={`${item.title} শেয়ার করুন`}
                      >
                        🔗 শেয়ার করুন / কপি করুন
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 border border-black/5 text-center shadow-xs">
            <p className="text-xl">🔍</p>
            <p className="text-xs font-bold text-stone-500 mt-2">কোনো ম্যাচিং তথ্য পাওয়া যায়নি।</p>
            <p className="text-[10px] text-stone-400 mt-1">অন্য কোনো কিওয়ার্ড দিয়ে চেষ্টা করুন।</p>
          </div>
        )}
      </div>
    </div>
  );
}
