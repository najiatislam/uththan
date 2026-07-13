import { useEffect, useState } from 'react';
import { getMentors, getMyMentor, matchMentor, unmatchMentor } from '../api';
import SkeletonCard from '../components/SkeletonCard';
import { getSavedUser } from '../utils/auth';
import ChatRoom from '../components/ChatRoom';

interface Mentor {
  id: number;
  _id?: string;
  name: string;
  role?: string;
  organization?: string;
  expertise?: string;
  avatar?: string;
  bio: string;
  available: boolean;
  subjects: string[];
}

export default function Bondhon() {
  const user = getSavedUser();
  const studentId = user?.id || 'usr-default';
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [myMentor, setMyMentor] = useState<Mentor | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Matchmaking Questionnaire State
  const [step, setStep] = useState<number>(0); // 0 = start, 1 = Q1, 2 = Q2, 3 = loading match, 4 = active chat
  const [answers, setAnswers] = useState<string[]>([]);

  const fetchMentorshipData = () => {
    setLoading(true);
    Promise.all([getMentors(), getMyMentor()])
      .then(([mentorsRes, myMentorRes]) => {
        setMentors(mentorsRes.data.mentors || []);
        const matched = myMentorRes.data.mentor;
        setMyMentor(matched);
        
        if (matched) {
          setStep(4);
        } else {
          setStep(0);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching mentorship data:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMentorshipData();
  }, []);

  const handleStartQuestionnaire = () => {
    setAnswers([]);
    setStep(1);
  };

  const handleAnswerQuestion = (ans: string, nextStep: number) => {
    const newAnswers = [...answers, ans];
    setAnswers(newAnswers);
    setStep(nextStep);
    
    if (nextStep === 3) {
      setTimeout(() => {
        matchMentor(newAnswers)
          .then((res) => {
            setMyMentor(res.data.mentor);
            setStep(4);
          })
          .catch((err) => {
            console.error('Error matching mentor:', err);
            setStep(0);
          });
      }, 1500);
    }
  };

  const handleDisconnect = () => {
    if (window.confirm('আপনি কি আপনার বর্তমান মেন্টরের সাথে যোগাযোগ ছিন্ন করে নতুন করে ম্যাচ করতে চান?')) {
      setLoading(true);
      unmatchMentor()
        .then(() => {
          setMyMentor(null);
          setStep(0);
          setLoading(false);
        })
        .catch((err) => {
          console.error('Error unmatching:', err);
          setLoading(false);
        });
    }
  };

  return (
    <div className="h-full flex flex-col pb-24">
      {/* Header Banner */}
      <div className="bg-[#1A6B4A] px-6 pt-12 pb-5 rounded-b-[2rem] shadow-md shrink-0">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-white text-2xl font-bold tracking-tight">বন্ধন মেন্টরশিপ</h1>
            <p className="text-emerald-100/80 text-xs mt-1 font-semibold">
              ক্যারিয়ার ও শিক্ষায় দলিত তরুণদের সঠিক পথপ্রদর্শন
            </p>
          </div>
          {step === 4 && myMentor && (
            <button
              onClick={handleDisconnect}
              className="text-[10px] bg-red-800/40 text-red-200 border border-red-700/50 hover:bg-red-900/60 px-2.5 py-1 rounded-xl font-bold transition-all"
            >
              রিম্যাচ 🔄
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-hidden p-4 flex flex-col justify-center">
        {loading ? (
          <div className="flex flex-col gap-4 pt-2">
            <SkeletonCard lines={3} />
            <SkeletonCard lines={3} />
          </div>
        ) : (
          <>
            {/* Step 0: Welcome Screen */}
            {step === 0 && (
              <div className="bg-white rounded-3xl p-5 border border-black/5 shadow-sm text-center flex flex-col gap-4 max-h-[calc(100vh-180px)] overflow-y-auto no-scrollbar">
                <div className="w-14 h-14 bg-[#EEEAFC] text-[#5A3E9B] rounded-2xl mx-auto flex items-center justify-center text-2xl shadow-sm">
                  🤝
                </div>
                <div>
                  <h2 className="font-extrabold text-[#1A1208] text-base">আপনার ব্যক্তিগত মেন্টর খুঁজুন</h2>
                  <p className="text-[11px] text-stone-500 mt-1.5 leading-relaxed font-semibold">
                    উচ্চ শিক্ষা, ক্যারিয়ার রুটিন ও আইনি অধিকার বিষয়ে পরামর্শ পেতে আমাদের অভিজ্ঞ স্বেচ্ছাসেবক মেন্টরদের সাথে যুক্ত হোন।
                  </p>
                </div>
                
                <button
                  onClick={handleStartQuestionnaire}
                  className="bg-[#5A3E9B] hover:bg-[#452d78] text-white text-xs font-bold py-3 rounded-2xl transition-all shadow-md active:scale-95 animate-bounce-subtle"
                >
                  মেন্টর ম্যাচিং কুইজ শুরু করুন
                </button>

                <div className="border-t border-stone-100 pt-4 text-left">
                  <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-2.5">
                    আমাদের মেন্টর প্যানেল
                  </p>
                  <div className="flex flex-col gap-2">
                    {mentors.slice(0, 3).map(mentor => (
                      <div key={mentor.id} className="flex gap-3 p-2 bg-stone-50 border border-stone-150 rounded-xl items-center">
                        <img src={mentor.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150"} alt={mentor.name} className="w-8 h-8 rounded-full object-cover" />
                        <div>
                          <p className="text-xs font-bold text-stone-800 leading-tight">{mentor.name}</p>
                          <p className="text-[9px] text-stone-500 leading-tight mt-0.5">{mentor.role || mentor.subjects.join(', ')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Question 1 */}
            {step === 1 && (
              <div className="bg-white rounded-3xl p-6 border border-black/5 shadow-sm flex flex-col gap-5">
                <div className="flex justify-between items-center text-xs font-bold text-[#5A3E9B]">
                  <span>প্রশ্ন ১ / ২</span>
                  <span>৫০% সম্পন্ন</span>
                </div>
                <h3 className="font-extrabold text-[#1A1208] text-base leading-snug">
                  আপনার বর্তমান পড়াশোনার স্তর কোনটি?
                </h3>
                <div className="flex flex-col gap-3">
                  {['মাধ্যমিক (SSC / দাখিল)', 'উচ্চ মাধ্যমিক (HSC / আলিম)', 'স্নাতক / উচ্চশিক্ষা', 'শিক্ষা বিরতি / কর্মজীবী'].map((option) => (
                    <button
                      key={option}
                      onClick={() => handleAnswerQuestion(option, 2)}
                      className="border border-stone-200 hover:border-[#5A3E9B] hover:bg-[#EEEAFC]/30 p-3.5 rounded-2xl text-left text-xs font-bold text-stone-700 transition-all active:scale-98"
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Question 2 */}
            {step === 2 && (
              <div className="bg-white rounded-3xl p-6 border border-black/5 shadow-sm flex flex-col gap-5">
                <div className="flex justify-between items-center text-xs font-bold text-[#5A3E9B]">
                  <span>প্রশ্ন ২ / ২</span>
                  <span>১০০% সম্পন্ন</span>
                </div>
                <h3 className="font-extrabold text-[#1A1208] text-base leading-snug">
                  আপনি মূলত কোন বিষয়ে মেন্টরের সাহায্য চান?
                </h3>
                <div className="flex flex-col gap-3">
                  {['পড়াশোনা ও রুটিন গাইডেন্স', 'ক্যারিয়ার পরামর্শ ও চাকুরি প্রস্তুতি', 'সরকারি অধিকার ও আইনি সহায়তা', 'মানসিক চাপ ও মোটিভেশন'].map((option) => (
                    <button
                      key={option}
                      onClick={() => handleAnswerQuestion(option, 3)}
                      className="border border-stone-200 hover:border-[#5A3E9B] hover:bg-[#EEEAFC]/30 p-3.5 rounded-2xl text-left text-xs font-bold text-stone-700 transition-all active:scale-98"
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Matching Loader */}
            {step === 3 && (
              <div className="bg-white rounded-3xl p-6 border border-black/5 shadow-sm text-center py-12 flex flex-col items-center justify-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-[#5A3E9B] border-t-transparent rounded-full animate-spin" />
                  <span className="absolute inset-0 flex items-center justify-center text-xl">🤝</span>
                </div>
                <h3 className="font-bold text-[#1A1208] text-sm mt-3">পছন্দ বিশ্লেষণ করা হচ্ছে...</h3>
                <p className="text-[11px] text-stone-400 font-semibold">আপনার জন্য সেরা ক্যারিয়ার মেন্টর ম্যাচ করা হচ্ছে। অনুগ্রহ করে অপেক্ষা করুন।</p>
              </div>
            )}

            {/* Step 4: Active Chat & Mentor Profile */}
            {step === 4 && myMentor && (
              <div className="flex flex-col flex-1 overflow-hidden -mx-4 -mb-4">
                {/* Mini Mentor Profile */}
                <div className="bg-white border-b border-stone-150 p-4 shrink-0 flex gap-3 items-center">
                  <img
                    src={myMentor.avatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150"}
                    alt={myMentor.name}
                    className="w-10 h-10 rounded-full object-cover border border-stone-200"
                  />
                  <div>
                    <h3 className="text-xs font-extrabold text-stone-800">{myMentor.name}</h3>
                    <p className="text-[10px] text-stone-500 font-bold leading-tight">
                      {myMentor.role || 'স্বেচ্ছাসেবক মেন্টর'}, {myMentor.organization || 'উথথান হাব'}
                    </p>
                    <span className="text-[9px] bg-[#EEEAFC] text-[#5A3E9B] border border-[#dcd3fa] px-2 py-0.5 rounded-md font-bold inline-block mt-1">
                      🎯 {myMentor.expertise || myMentor.subjects?.join(', ')}
                    </span>
                  </div>
                </div>

                {/* Persistent Message Console */}
                <div className="flex-1 overflow-hidden p-2 flex flex-col">
                  <ChatRoom
                    roomId={`${studentId}_${myMentor.id || myMentor._id}`}
                    currentUserId={studentId}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
