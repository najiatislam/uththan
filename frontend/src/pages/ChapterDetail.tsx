import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

interface Chapter {
  title: string;
  content: string;
  videoUrl: string;
  completed: boolean;
}

export default function ChapterDetail() {
  const { courseId, chapterIndex } = useParams<{ courseId: string; chapterIndex: string }>();
  const navigate = useNavigate();
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!courseId || !chapterIndex) return;
    api
      .get(`/shikkha/courses/${courseId}/chapters/${chapterIndex}`)
      .then((res) => {
        setChapter(res.data.chapter);
        setDone(res.data.chapter.completed);
      })
      .catch(() => setError('অধ্যায় লোড করতে সমস্যা হয়েছে'))
      .finally(() => setLoading(false));
  }, [courseId, chapterIndex]);

  const markComplete = async () => {
    if (done || marking) return;
    setMarking(true);
    try {
      await api.patch(`/shikkha/courses/${courseId}/chapters/${chapterIndex}/complete`);
      setDone(true);
    } catch {
      alert('সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    } finally {
      setMarking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-4 border-[#1A6B4A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !chapter) {
    return (
      <div className="flex flex-col items-center justify-center h-screen px-6 text-center">
        <p className="text-[#7A6151]">{error || 'অধ্যায় পাওয়া যায়নি'}</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-sm text-[#1A6B4A] underline">
          ফিরে যান
        </button>
      </div>
    );
  }

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-[#1A6B4A] px-5 pt-10 pb-5 flex items-start gap-3">
        <button
          onClick={() => navigate(-1)}
          className="text-white text-xl mt-0.5 flex-shrink-0"
          aria-label="পেছনে যান"
        >
          ←
        </button>
        <h1 className="text-white text-base font-bold leading-snug">{chapter.title}</h1>
      </div>

      <div className="px-4 mt-4 flex flex-col gap-4">
        {/* Video (if available) */}
        {chapter.videoUrl && (
          <div className="rounded-xl overflow-hidden border border-black/10">
            <iframe
              src={chapter.videoUrl}
              title={chapter.title}
              className="w-full"
              style={{ height: '200px' }}
              allowFullScreen
              loading="lazy"
            />
          </div>
        )}

        {/* Content */}
        <div className="bg-white rounded-xl p-5 border border-black/5">
          <pre
            className="text-sm text-[#1A1208] leading-relaxed whitespace-pre-wrap font-sans"
            style={{ fontFamily: "'Hind Siliguri', sans-serif" }}
          >
            {chapter.content}
          </pre>
        </div>

        {/* Mark complete */}
        <button
          onClick={markComplete}
          disabled={done || marking}
          className={`w-full py-3 rounded-xl text-sm font-semibold transition-colors ${
            done
              ? 'bg-[#E3F4EC] text-[#1A6B4A] border border-[#1A6B4A]/30'
              : 'bg-[#1A6B4A] text-white active:opacity-80'
          }`}
          aria-label={done ? 'অধ্যায় সম্পন্ন হয়েছে' : 'অধ্যায় সম্পন্ন হিসেবে চিহ্নিত করুন'}
        >
          {marking ? '...' : done ? '✓ অধ্যায় সম্পন্ন হয়েছে' : 'অধ্যায় সম্পন্ন করুন'}
        </button>
      </div>
    </div>
  );
}
