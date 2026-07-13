import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCourses, enrollCourse } from '../api';
import SkeletonCard from '../components/SkeletonCard';

interface Course {
  id: number;
  title: string;
  subject: string;
  totalChapters: number;
  completedChapters: number;
  level: 'SSC' | 'HSC';
  free: boolean;
  enrolled: boolean;
}

const getChapters = (subject: string, total: number) => {
  const chaptersMap: Record<string, string[]> = {
    'Physics': [
      'ভৌত রাশি ও পরিমাপ', 'গতি', 'বল', 'কাজ, ক্ষমতা ও শক্তি', 'পদার্থের অবস্থা ও চাপ',
      'বস্তুর ওপর তাপের প্রভাব', 'তরঙ্গ ও শব্দ', 'আলোর প্রতিফলন', 'আলোর প্রতিসরণ',
      'স্থির তড়িৎ', 'চল তড়িৎ', 'বিদ্যুতের চৌম্বক ক্রিয়া', 'আধুনিক পদার্থবিজ্ঞান ও ইলেকট্রনিক্স'
    ],
    'Mathematics': [
      'বাস্তব সংখ্যা', 'সেট ও ফাংশন', 'বীজগাণিতিক রাশি', 'অনুপাত ও অনুপাত বিশ্লেষণ',
      'দ্বিপদী বিস্তৃতি', 'এক চলকবিশিষ্ট সমীকরণ', 'দুই চলকবিশিষ্ট সরল সহসমীকরণ', 'পরিসংখ্যান',
      'বৃত্ত', 'ত্রিকোণমিতি', 'দূরত্ব ও উচ্চতা', 'বীজগাণিতিক অনুপাত ও সদৃশতা',
      'ক্ষেত্রফল সম্পর্কিত উপপাদ্য', 'ধারা', 'জ্যামিতিক অঙ্কন'
    ],
    'Chemistry': [
      'রসায়নের ধারণা', 'পদার্থের অবস্থা', 'পদার্থের গঠন', 'পর্যায় সারণি', 'রাসায়নিক বন্ধন',
      'মোলের ধারণা ও রাসায়নিক গণনা', 'রাসায়নিক বিক্রিয়া', 'রসায়ন ও শক্তি', 'এসিড-ক্ষার সমতা',
      'খনিজ সম্পদ-ধাতু-অধাতু'
    ],
    'Higher Math': [
      'ত্রিকোণমিতি', 'স্থানাঙ্ক জ্যামিতি', 'ভেক্টর', 'অসীম ধারা', 'সমভাব্যতা', 'জ্যামিতি',
      'দ্বিপদী বিস্তৃতি', 'সুচকীয় ও লগারিদমীয় ফাংশন', 'সমতলীয় জ্যামিতি', 'বীজগাণিতিক রাশি',
      'অসমতা', 'ঘন জ্যামিতি'
    ]
  };

  const defaultChapters = Array.from({ length: total }, (_, i) => `অধ্যায় ${i + 1}: সাধারণ পাঠ`);
  return chaptersMap[subject] || defaultChapters;
};

export default function Shikkha() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeTab, setActiveTab] = useState<'SSC' | 'HSC'>('SSC');
  const [expandedCourseId, setExpandedCourseId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchCourses = () => {
    setLoading(true);
    getCourses()
      .then((res) => {
        setCourses(res.data.courses);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching courses:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleEnroll = (id: number) => {
    enrollCourse(id)
      .then(() => {
        fetchCourses();
      })
      .catch((err) => console.error('Error enrolling in course:', err));
  };

  const filteredCourses = courses
    .filter(c => c.level === activeTab)
    .filter(c => c.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="pb-24">
      {/* Header Banner */}
      <div className="bg-[#1A6B4A] px-6 pt-12 pb-6 rounded-b-[2rem] shadow-md">
        <h1 className="text-white text-2xl font-bold tracking-tight">শিক্ষা হাব</h1>
        <p className="text-emerald-100/80 text-xs mt-1 font-semibold">
          SSC ও HSC রিমেডিয়াল কোচিং — নিজের গতিতে শিখুন
        </p>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="কোর্স খুঁজুন..."
          className="mt-3 w-full rounded-xl px-4 py-2 text-sm text-[#1A1208] outline-none bg-white/90"
          aria-label="কোর্স অনুসন্ধান"
        />
      </div>

      <div className="px-4 mt-6">
        {/* Navigation Tabs */}
        <div className="flex bg-stone-200/60 p-1 rounded-xl mb-5">
          <button
            onClick={() => { setActiveTab('SSC'); setExpandedCourseId(null); }}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
              activeTab === 'SSC'
                ? 'bg-[#1A6B4A] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-800'
            }`}
          >
            SSC কোর্সসমূহ
          </button>
          <button
            onClick={() => { setActiveTab('HSC'); setExpandedCourseId(null); }}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
              activeTab === 'HSC'
                ? 'bg-[#1A6B4A] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-800'
            }`}
          >
            HSC কোর্সসমূহ
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col gap-4">
            <SkeletonCard lines={3} />
            <SkeletonCard lines={3} />
            <SkeletonCard lines={2} />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredCourses.map((course) => {
              const progressPercent = Math.round((course.completedChapters / course.totalChapters) * 100);
              const isExpanded = expandedCourseId === course.id;
              const chapters = getChapters(course.subject, course.totalChapters);

              return (
                <div
                  key={course.id}
                  className={`bg-white rounded-2xl border transition-all duration-200 shadow-sm ${
                    isExpanded ? 'border-[#1A6B4A]' : 'border-black/5 hover:border-stone-300'
                  }`}
                >
                  {/* Course Card Header */}
                  <div
                    onClick={() => {
                      if (course.enrolled) {
                        setExpandedCourseId(isExpanded ? null : course.id);
                      }
                    }}
                    className={`p-4 ${course.enrolled ? 'cursor-pointer' : ''}`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] uppercase font-extrabold tracking-wider bg-stone-100 text-stone-600 px-2 py-0.5 rounded-md">
                          {course.subject}
                        </span>
                        <h2 className="font-bold text-[#1A1208] text-base mt-2">{course.title}</h2>
                      </div>
                      {course.free && (
                        <span className="text-[10px] bg-[#E3F4EC] text-[#1A6B4A] px-2.5 py-0.5 rounded-full font-bold">
                          বিনামূল্যে
                        </span>
                      )}
                    </div>

                    {course.enrolled ? (
                      <div className="mt-4">
                        <div className="flex justify-between items-center mb-1.5 text-xs font-semibold text-stone-500">
                          <span>অগ্রগতি: {progressPercent}%</span>
                          <span>{course.completedChapters}/{course.totalChapters} অধ্যায়</span>
                        </div>
                        <div className="bg-[#E3F4EC] rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-[#1A6B4A] rounded-full h-2 transition-all duration-500"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-stone-400 mt-2 text-right font-medium">
                          {isExpanded ? 'অধ্যায় তালিকা লুকাতে ক্লিক করুন ▲' : 'অধ্যায় দেখতে ক্লিক করুন ▼'}
                        </p>
                      </div>
                    ) : (
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-xs text-stone-500 font-medium">কোর্সটিতে এখনও যুক্ত হননি</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEnroll(course.id);
                          }}
                          className="bg-[#1A6B4A] hover:bg-[#124d35] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors active:scale-95"
                        >
                          শুরু করুন
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Expanded Chapters List */}
                  {isExpanded && course.enrolled && (
                    <div className="border-t border-stone-150 bg-[#FBFBFA] rounded-b-2xl p-4">
                      <p className="text-[11px] font-bold text-stone-500 uppercase tracking-wide mb-3">
                        অধ্যায়সমূহ ও সম্পন্নতা ট্র্যাকার
                      </p>
                      <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
                        {chapters.map((chapterName, idx) => {
                          const isDone = idx < course.completedChapters;
                          const courseDbId = (course as any)._id || String(course.id);
                          return (
                            <button
                              key={idx}
                              onClick={() => navigate(`/shikkha/${courseDbId}/chapter/${idx}`)}
                              className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all w-full ${
                                isDone 
                                  ? 'bg-[#E3F4EC]/65 border-[#bfe3d3] text-[#0F4430]' 
                                  : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'
                              }`}
                              aria-label={`${chapterName} পড়ুন`}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center border text-xs font-bold transition-all ${
                                  isDone 
                                    ? 'bg-[#1A6B4A] border-[#1A6B4A] text-white' 
                                    : 'border-stone-400 text-transparent'
                                }`}>
                                  ✓
                                </div>
                                <div className="flex-1">
                                  <p className="text-xs font-bold leading-tight">
                                    {idx + 1}. {chapterName}
                                  </p>
                                </div>
                              </div>
                              <span className="text-[10px] text-stone-400 font-medium">→</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {filteredCourses.length === 0 && (
              <p className="text-center text-[#7A6151] text-sm py-10">
                "{search}" — কোনো কোর্স পাওয়া যায়নি
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
