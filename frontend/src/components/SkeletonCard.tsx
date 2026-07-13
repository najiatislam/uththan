interface SkeletonCardProps {
  lines?: number;
  height?: string;
}

export default function SkeletonCard({ lines = 3, height = 'h-4' }: SkeletonCardProps) {
  return (
    <div
      className="bg-white rounded-2xl p-5 border border-black/5 animate-pulse"
      aria-busy="true"
      aria-label="লোড হচ্ছে"
    >
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`bg-stone-200 rounded-lg ${height} mb-2 ${
            i === 0 ? 'w-3/4' : i % 2 === 0 ? 'w-full' : 'w-2/3'
          }`}
        />
      ))}
    </div>
  );
}
