import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const FAQ = [
  {
    q: 'উত্থান অ্যাপ কী?',
    a: 'উত্থান হলো বাংলাদেশের সুবিধাবঞ্চিত সম্প্রদায়ের জন্য একটি ডিজিটাল প্ল্যাটফর্ম। এখানে বিনামূল্যে শিক্ষা, সরকারি অধিকারের তথ্য, মেন্টরশিপ এবং মাইক্রো-বিমা পাবেন।',
  },
  {
    q: 'কোর্স কীভাবে শুরু করবো?',
    a: 'নিচের নেভিগেশন বার থেকে "শিক্ষা" ট্যাপ করুন। একটি কোর্স বেছে নিন এবং "শুরু করুন" বাটনে ক্লিক করুন।',
  },
  {
    q: 'মেন্টর কীভাবে পাবো?',
    a: '"বন্ধন" সেকশনে যান। কুইজে অংশ নিন এবং আপনার জন্য সেরা মেন্টর স্বয়ংক্রিয়ভাবে নির্বাচন করা হবে।',
  },
  {
    q: 'বিমা দাবি কীভাবে করবো?',
    a: '"সুরক্ষা" সেকশনে যান। সক্রিয় প্ল্যান থাকলে "বিমা দাবি উত্থাপন" বাটন দেখতে পাবেন।',
  },
  {
    q: 'পাসওয়ার্ড ভুলে গেছি — কী করবো?',
    a: 'লগইন পেজে "পাসওয়ার্ড ভুলে গেছেন?" লিংকে ক্লিক করুন এবং সহায়তা নম্বরে যোগাযোগ করুন: 01700-000000।',
  },
  {
    q: 'অ্যাপটি কি বিনামূল্যে?',
    a: 'হ্যাঁ! শিক্ষা, অধিকার তথ্য, এবং মেন্টরশিপ সম্পূর্ণ বিনামূল্যে। শুধুমাত্র বিমা স্কিমে প্রিমিয়াম প্রযোজ্য।',
  },
];

export default function Help() {
  const navigate = useNavigate();
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="pb-20">
      <div className="bg-[#1A6B4A] px-5 pt-10 pb-5 flex items-center gap-3">
        <button onClick={() => navigate(-1)} aria-label="পেছনে যান" className="text-white text-xl">←</button>
        <div>
          <h1 className="text-white text-xl font-bold">সাহায্য ও তথ্য</h1>
          <p className="text-white/75 text-xs mt-0.5">সাধারণ প্রশ্নোত্তর</p>
        </div>
      </div>

      <div className="px-4 mt-4 flex flex-col gap-2">
        {/* About card */}
        <div className="bg-[#E3F4EC] rounded-xl p-4 border border-[#1A6B4A]/20 mb-2">
          <p className="text-sm font-semibold text-[#1A6B4A] mb-1">🌱 উত্থান সম্পর্কে</p>
          <p className="text-xs text-[#1A6B4A]/80 leading-relaxed">
            সমতার পথে অগ্রযাত্রা — বাংলাদেশের দলিত ও সুবিধাবঞ্চিত সম্প্রদায়ের জন্য শিক্ষা, অধিকার ও সুরক্ষার একটি ডিজিটাল প্ল্যাটফর্ম।
          </p>
        </div>

        <p className="text-xs font-semibold text-[#7A6151] uppercase tracking-widest px-1 mb-1">সাধারণ প্রশ্ন</p>

        {FAQ.map((item, i) => (
          <button
            key={i}
            onClick={() => setOpen(open === i ? null : i)}
            className="bg-white rounded-xl p-4 border border-black/5 text-left w-full"
            aria-expanded={open === i}
          >
            <div className="flex justify-between items-start gap-2">
              <p className="text-sm font-semibold text-[#1A1208]">{item.q}</p>
              <span className="text-[#1A6B4A] flex-shrink-0">{open === i ? '▲' : '▼'}</span>
            </div>
            {open === i && (
              <p className="text-xs text-[#3A3020] mt-2 leading-relaxed border-t pt-2">
                {item.a}
              </p>
            )}
          </button>
        ))}

        {/* Contact */}
        <div className="bg-white rounded-xl p-4 border border-black/5 mt-2">
          <p className="text-sm font-semibold text-[#1A1208] mb-2">📞 সহায়তা কেন্দ্র</p>
          <p className="text-xs text-[#7A6151]">সোম–শুক্র: সকাল ৯টা – বিকাল ৫টা</p>
          <a
            href="tel:01700000000"
            className="mt-2 block text-center bg-[#1A6B4A] text-white text-sm py-2 rounded-xl font-medium"
          >
            📱 01700-000000 কল করুন
          </a>
        </div>
      </div>
    </div>
  );
}
