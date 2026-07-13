import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled UI error captured by boundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-[#F8F5F0]">
          <span className="text-5xl mb-4">⚠️</span>
          <h1 className="font-extrabold text-[#1A1208] text-lg">কিছু একটা ভুল হয়েছে</h1>
          <p className="text-xs text-stone-500 mt-2 leading-relaxed max-w-xs font-semibold">
            পৃষ্ঠাটি রেন্ডার করার সময় একটি ত্রুটি ঘটেছে। অনুগ্রহ করে পৃষ্ঠাটি রিফ্রেশ করুন অথবা হোমে ফিরে যান।
          </p>
          <div className="flex gap-3 mt-6">
            <button
              onClick={() => window.location.reload()}
              className="bg-[#1A6B4A] hover:bg-[#124d35] text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs transition-all active:scale-95"
            >
              পুনরায় চেষ্টা করুন
            </button>
            <button
              onClick={() => {
                window.location.hash = '#/';
                window.location.reload();
              }}
              className="border border-[#1A6B4A] text-[#1A6B4A] text-xs font-bold px-5 py-2.5 rounded-xl transition-all active:scale-95"
            >
              হোমে যান
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
