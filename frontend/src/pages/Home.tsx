import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCourses } from '../api';
import { getSavedUser } from '../utils/auth';
import NotificationBell from '../components/NotificationBell';

interface Course {
  id: number;
  title: string;
  subject: string;
  totalChapters: number;
  completedChapters: number;
  level: string;
  free: boolean;
  enrolled: boolean;
}

const features = [
  { icon: '📚', name: 'শিক্ষা', sub: 'Learning Hub', tag: 'বিনামূল্যে', color: 'bg-[#E3F4EC] text-[#1A6B4A] border-[#bfe3d3]', path: '/shikkha' },
  { icon: '⚖️', name: 'অধিকার', sub: 'Rights Portal', tag: 'সরকারি তথ্য', color: 'bg-[#E4EEF9] text-[#1558A0] border-[#c7dcf2]', path: '/odhikar' },
  { icon: '🤝', name: 'বন্ধন', sub: 'Mentorship', tag: 'স্বেচ্ছাসেবী', color: 'bg-[#EEEAFC] text-[#5A3E9B] border-[#dcd3fa]', path: '/bondhon' },
  { icon: '🛡️', name: 'সুরক্ষা', sub: 'Insurance', tag: 'মাইক্রো-বিমা', color: 'bg-[#FAE8EA] text-[#B83040] border-[#f7cfd3]', path: '/surokkha' },
];

const QUOTES = [
  { text: 'শিক্ষাই জাতির মেরুদণ্ড।', author: 'বাংলাদেশি প্রবাদ' },
  { text: 'Education is the most powerful weapon which you can use to change the world.', author: 'Nelson Mandela' },
  { text: 'সাফল্যের কোনো শর্টকাট নেই — শুধু আছে কঠোর পরিশ্রম।', author: 'প্রবাদ' },
  { text: 'স্বপ্ন দেখো, পরিশ্রম করো, সাফল্য পাও।', author: 'উত্থান' },
  { text: 'জ্ঞানই শক্তি।', author: 'ফ্রান্সিস বেকন' },
  { text: 'প্রতিটি দিন একটি নতুন সুযোগ।', author: 'প্রবাদ' },
  { text: 'অধিকার আদায় করতে হয়, ভিক্ষা করতে হয় না।', author: 'বাংলাদেশি প্রবাদ' },
];

export default function Home() {
  const navigate = useNavigate();
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const todayQuote = QUOTES[new Date().getDate() % QUOTES.length];

  useEffect(() => {
    getCourses()
      .then((res) => {
        // Find first enrolled course to display on home screen
        const enrolled = res.data.courses.find((c: Course) => c.enrolled);
        if (enrolled) {
          setActiveCourse(enrolled);
        } else if (res.data.courses.length > 0) {
          setActiveCourse(res.data.courses[0]);
        }
      })
      .catch((err) => console.error('Error fetching courses on Home:', err));
  }, []);

  const progressPercent = activeCourse
    ? Math.round((activeCourse.completedChapters / activeCourse.totalChapters) * 100)
    : 0;

  const user = getSavedUser();
  const userName = user?.name || 'রাহেলা বেগম';
  const avatarLetter = userName[0] || 'র';

  return (
    <div className="pb-24">
      {/* Premium Header */}
      <div className="bg-[#1A6B4A] px-6 pt-12 pb-8 rounded-b-[2rem] shadow-[0_4px_20px_rgba(26,107,74,0.15)] relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-10 -translate-y-10" />
        <div className="absolute -bottom-8 left-10 w-24 h-24 bg-white/5 rounded-full" />
        
        <div className="flex justify-between items-start relative z-10">
          <div>
            <p className="text-emerald-100/80 text-xs font-semibold uppercase tracking-wider">স্বাগতম ফিরে,</p>
            <h1 className="text-white text-2xl font-bold mt-1 tracking-tight">{userName}</h1>
            <p className="text-emerald-150 text-xs mt-2 text-emerald-100/90 font-medium">
              🌱 উত্থান — সম্ভাবনার পথে একসাথে
            </p>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 border-2 border-white/20 flex items-center justify-center text-white font-bold text-lg shadow-lg">
              {avatarLetter}
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 mt-6 flex flex-col gap-5">
        {/* Alert / Announcement */}
        <button
          onClick={() => navigate('/odhikar')}
          className="bg-[#FFF8F0] rounded-2xl p-4 border border-amber-200 flex gap-4 shadow-sm animate-pulse-subtle w-full text-left cursor-pointer active:opacity-80 transition-opacity"
          aria-label="অধিকার পোর্টালে যান"
        >
          <div className="text-2xl mt-0.5">📢</div>
          <div>
            <p className="text-sm font-bold text-[#C96A18]">নতুন সরকারি বিজ্ঞপ্তি</p>
            <p className="text-xs text-[#7A5020] mt-1 leading-relaxed font-medium">
              ২০২৬ সালের সামাজিক নিরাপত্তা কার্যক্রমের অধীনে দলিত ও অনগ্রসর জনগোষ্ঠীর জন্য বিশেষ অনুদান প্রদান কার্যক্রম চালু হয়েছে। বিস্তারিত তথ্য অধিকার ট্যাবে দেখুন।
            </p>
          </div>
        </button>

        {/* Feature Grid */}
        <div>
          <p className="text-xs font-bold text-[#7A6151] uppercase tracking-widest px-1 mb-3">
            মূল পরিষেবা সমূহ
          </p>
          <div className="grid grid-cols-2 gap-4">
            {features.map((f) => (
              <button
                key={f.path}
                onClick={() => navigate(f.path)}
                className="bg-white rounded-2xl p-4 border border-black/5 text-left transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 active:scale-95 group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-4 transition-transform group-hover:scale-110 ${f.color.split(' ')[0]}`}>
                  {f.icon}
                </div>
                <p className="font-bold text-[#1A1208] text-base group-hover:text-[#1A6B4A] transition-colors">{f.name}</p>
                <p className="text-[10px] text-[#7A6151] mt-0.5 font-medium">{f.sub}</p>
                <span className={`text-[10px] px-2 py-0.5 rounded-full mt-3 inline-block font-semibold border ${f.color.split(' ').slice(0, 2).join(' ')} ${f.color.split(' ')[2]}`}>
                  {f.tag}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Progress Card */}
        <div>
          <p className="text-xs font-bold text-[#7A6151] uppercase tracking-widest px-1 mb-3">
            আমার অগ্রগতি
          </p>
          <div className="bg-white rounded-2xl p-5 border border-black/5 shadow-sm">
            {activeCourse ? (
              <div>
                <div className="flex justify-between items-center mb-3">
                  <p className="text-sm font-bold text-[#1A1208] flex items-center gap-1.5">
                    📖 {activeCourse.title}
                  </p>
                  <p className="text-sm font-extrabold text-[#1A6B4A]">{progressPercent}%</p>
                </div>
                <div className="bg-[#E3F4EC] rounded-full h-2.5 overflow-hidden">
                  <div 
                    className="bg-[#1A6B4A] rounded-full h-2.5 transition-all duration-500 ease-out" 
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-[#7A6151] mt-3 font-semibold">
                  <span>{activeCourse.totalChapters}টির মধ্যে {activeCourse.completedChapters}টি অধ্যায় সম্পন্ন</span>
                  <button 
                    onClick={() => navigate('/shikkha')}
                    className="text-[#1A6B4A] hover:underline"
                  >
                    পড়া চালিয়ে যান →
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-stone-500 font-medium">কোনো কোর্সে এখনও ভর্তি হননি</p>
                <button
                  onClick={() => navigate('/shikkha')}
                  className="mt-3 text-xs bg-[#1A6B4A] text-white px-4 py-2 rounded-xl font-bold"
                >
                  কোর্স শুরু করুন
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Motivational Card */}
        <div className="bg-gradient-to-r from-[#1A1208] to-[#2E2012] rounded-2xl p-5 border border-white/5 shadow-inner text-amber-50">
          <p className="text-xs font-semibold tracking-wider text-amber-400/80">আজকের অনুপ্রেরণা</p>
          <p className="text-sm mt-2 italic font-medium leading-relaxed">
            "{todayQuote.text}"
          </p>
          <p className="text-[10px] text-right mt-3 text-amber-200/60">— {todayQuote.author}</p>
        </div>
      </div>
    </div>
  );
}
