import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, register } from '../api';
import { setToken, setSavedUser } from '../utils/auth';

export default function Login() {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !password || (isSignUp && !name)) {
      setError('সবগুলো ফিল্ড পূরণ করুন');
      return;
    }

    setError('');
    setLoading(true);

    const payload = isSignUp ? { name, phone, password } : { phone, password };
    const apiCall = isSignUp ? register(payload) : login(payload);

    apiCall
      .then((res) => {
        setToken(res.data.token);
        setSavedUser(res.data.user);
        setLoading(false);
        navigate('/');
      })
      .catch((err) => {
        setLoading(false);
        setError(err.response?.data?.error || 'লগইন করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
      });
  };

  const handleDemoLogin = () => {
    setError('');
    setLoading(true);
    // Standard mock credentials
    login({ phone: '01700000000', password: 'password123' })
      .then((res) => {
        setToken(res.data.token);
        setSavedUser(res.data.user);
        setLoading(false);
        navigate('/');
      })
      .catch((err) => {
        setLoading(false);
        setError(err.response?.data?.error || 'ডেমো লগইন ব্যর্থ হয়েছে।');
      });
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-6 py-12">
      <div className="bg-white rounded-3xl p-6 border border-black/5 shadow-md flex flex-col gap-6 max-w-sm mx-auto w-full">
        {/* Logo and Brand */}
        <div className="text-center">
          <span className="text-4xl">🌱</span>
          <h1 className="text-[#1A6B4A] text-2xl font-black mt-2">উত্থান</h1>
          <p className="text-stone-400 text-[10px] font-bold uppercase tracking-widest mt-1">
            Ascent Towards Equality
          </p>
        </div>

        {/* Header Toggle */}
        <div className="flex bg-stone-100 p-1 rounded-xl">
          <button
            onClick={() => { setIsSignUp(false); setError(''); }}
            className={`flex-1 py-2 text-xs font-extrabold rounded-lg transition-all ${
              !isSignUp ? 'bg-[#1A6B4A] text-white shadow-xs' : 'text-stone-500'
            }`}
          >
            লগইন করুন
          </button>
          <button
            onClick={() => { setIsSignUp(true); setError(''); }}
            className={`flex-1 py-2 text-xs font-extrabold rounded-lg transition-all ${
              isSignUp ? 'bg-[#1A6B4A] text-white shadow-xs' : 'text-stone-500'
            }`}
          >
            নতুন অ্যাকাউন্ট
          </button>
        </div>

        {error && (
          <div role="alert" className="bg-red-50 border border-red-150 text-red-700 rounded-xl p-3 text-xs font-semibold leading-relaxed">
            ⚠️ {error}
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isSignUp && (
            <div>
              <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                আপনার নাম
              </label>
              <input
                type="text"
                placeholder="নাম লিখুন"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-stone-200 focus:border-[#1A6B4A] focus:outline-none rounded-xl py-2.5 px-3 text-xs font-semibold text-stone-700"
              />
            </div>
          )}

          <div>
            <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
              মোবাইল নম্বর
            </label>
            <input
              type="text"
              placeholder="017xxxxxxxx"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border border-stone-200 focus:border-[#1A6B4A] focus:outline-none rounded-xl py-2.5 px-3 text-xs font-semibold text-stone-700"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
              পাসওয়ার্ড
            </label>
            <input
              type="password"
              placeholder="পাসওয়ার্ড লিখুন"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-stone-200 focus:border-[#1A6B4A] focus:outline-none rounded-xl py-2.5 px-3 text-xs font-semibold text-stone-700"
            />
            {!isSignUp && (
              <button
                type="button"
                onClick={() => setShowForgot(true)}
                className="text-[11px] text-[#1A6B4A] underline text-right w-full mt-1 block"
              >
                পাসওয়ার্ড ভুলে গেছেন?
              </button>
            )}
            {showForgot && (
              <div
                role="alert"
                className="mt-2 bg-[#E3F4EC] border border-[#1A6B4A]/30 rounded-xl p-3 text-xs text-[#1A6B4A] leading-relaxed"
              >
                📞 আপনার নিবন্ধিত মোবাইল নম্বরে কল করুন অথবা নিকটস্থ সহায়তা কেন্দ্রে যোগাযোগ করুন।
                <br />
                সহায়তা: <strong>01700-000000</strong>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1A6B4A] hover:bg-[#124d35] text-white text-xs font-bold py-3 rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 mt-2 active:scale-98"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>অপেক্ষা করুন...</span>
              </>
            ) : (
              <span>{isSignUp ? 'নিবন্ধন করুন' : 'লগইন'}</span>
            )}
          </button>
        </form>

        {/* Separator */}
        <div className="flex items-center gap-2 text-stone-300 text-[10px] font-bold uppercase tracking-wider">
          <div className="flex-1 h-px bg-stone-150" />
          <span>অথবা</span>
          <div className="flex-1 h-px bg-stone-150" />
        </div>

        {/* Demo Login Bypass */}
        <button
          onClick={handleDemoLogin}
          type="button"
          className="w-full border border-[#C96A18] text-[#C96A18] hover:bg-[#FDF0E3] text-xs font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-1 active:scale-98"
        >
          🔑 ডেমো গেস্ট লগইন (এক ক্লিকে)
        </button>
      </div>
    </div>
  );
}
