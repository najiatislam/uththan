import { lazy, Suspense } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { getToken } from './utils/auth';
import SkeletonCard from './components/SkeletonCard';
import BottomNav from './components/BottomNav';

// Lazy load pages for performance optimization
const Home          = lazy(() => import('./pages/Home'));
const Shikkha       = lazy(() => import('./pages/Shikkha'));
const Odhikar       = lazy(() => import('./pages/Odhikar'));
const Surokkha      = lazy(() => import('./pages/Surokkha'));
const Bondhon       = lazy(() => import('./pages/Bondhon'));
const Login         = lazy(() => import('./pages/Login'));
const Profile       = lazy(() => import('./pages/Profile'));
const Help          = lazy(() => import('./pages/Help'));
const ChapterDetail = lazy(() => import('./pages/ChapterDetail'));
const Admin         = lazy(() => import('./pages/Admin'));
const NotFound      = lazy(() => import('./pages/NotFound'));

// Protected Route Guard
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = getToken();
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

// Reusable Loading Skeleton Page Fallback
function PageLoader() {
  return (
    <div className="p-5 flex flex-col gap-4">
      <div className="w-1/2 h-6 bg-stone-200 rounded-lg animate-pulse mb-4" />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );
}

function AppContent() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  return (
    <div className={`mobile-frame flex flex-col justify-between overflow-x-hidden min-h-screen ${isLoginPage ? 'pb-0' : 'pb-20'}`}>
      {/* Keyboard Accessibility Skip Link */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 bg-white text-[#1A6B4A] border-2 border-[#1A6B4A] py-2 px-4 rounded-xl z-50 text-xs font-bold shadow-md"
      >
        মূল বিষয়বস্তুতে যান
      </a>

      {/* Screen Reader and Accessibility Main Area */}
      <main id="main-content" className="flex-1 w-full overflow-y-auto no-scrollbar focus:outline-none" tabIndex={-1}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
            <Route path="/shikkha" element={<ProtectedRoute><Shikkha /></ProtectedRoute>} />
            <Route path="/shikkha/:courseId/chapter/:chapterIndex" element={<ProtectedRoute><ChapterDetail /></ProtectedRoute>} />
            <Route path="/odhikar" element={<ProtectedRoute><Odhikar /></ProtectedRoute>} />
            <Route path="/surokkha" element={<ProtectedRoute><Surokkha /></ProtectedRoute>} />
            <Route path="/bondhon" element={<ProtectedRoute><Bondhon /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/help" element={<ProtectedRoute><Help /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      {/* Hide navigation on Login Screen */}
      {!isLoginPage && <BottomNav />}
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}
