import { useNavigate, useLocation } from 'react-router-dom';

const navItems = [
  { label: 'হোম',     icon: '🏠', path: '/' },
  { label: 'শিক্ষা',  icon: '📚', path: '/shikkha' },
  { label: 'অধিকার', icon: '⚖️', path: '/odhikar' },
  { label: 'বন্ধন',  icon: '🤝', path: '/bondhon' },
  { label: 'সুরক্ষা', icon: '🛡️', path: '/surokkha' },
  { label: 'প্রোফাইল', icon: '👤', path: '/profile' },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav 
      aria-label="প্রধান নেভিগেশন"
      className="absolute bottom-0 left-0 right-0 w-full bg-[#1E1711] flex justify-around py-3 px-1 border-t border-[#3a2c20] z-50 shadow-[0_-4px_12px_rgba(0,0,0,0.15)]"
    >
      {navItems.map((item) => {
        const isActive = item.path === '/'
          ? location.pathname === '/'
          : location.pathname.startsWith(item.path);
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            aria-label={`${item.label} পৃষ্ঠায় যান`}
            aria-current={isActive ? 'page' : undefined}
            className="flex flex-col items-center justify-center flex-1 gap-1 transition-all duration-150 active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none"
          >
            <span className={`text-base transition-transform ${isActive ? 'scale-110' : 'opacity-70'}`}>
              {item.icon}
            </span>
            <span
              className={`text-[8px] font-semibold tracking-wide transition-colors ${
                isActive ? 'text-[#C96A18]' : 'text-stone-400'
              }`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
