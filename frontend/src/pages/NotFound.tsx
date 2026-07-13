import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-[#F8F5F0]">
      <span className="text-5xl mb-4">🔍</span>
      <h1 className="font-extrabold text-[#1A1208] text-lg">পৃষ্ঠাটি পাওয়া যায়নি</h1>
      <p className="text-xs text-stone-500 mt-2 font-semibold max-w-xs">
        আপনি যে লিংকটি খুঁজছেন তা মুছে ফেলা হয়েছে অথবা তার ঠিকানা পরিবর্তন করা হয়েছে।
      </p>
      <button
        onClick={() => navigate('/')}
        className="mt-6 bg-[#1A6B4A] hover:bg-[#124d35] text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-all shadow-xs active:scale-95"
      >
        হোমে ফিরে যান
      </button>
    </div>
  );
}
