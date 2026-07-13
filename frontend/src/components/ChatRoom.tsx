import { useEffect, useState, useRef } from 'react';
import api from '../api';

interface Message {
  _id?: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
}

interface ChatRoomProps {
  roomId: string;
  currentUserId: string;
}

export default function ChatRoom({ roomId, currentUserId }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const fetchMessages = (showLoader = false) => {
    if (showLoader) setLoading(true);
    api.get(`/bondhon/messages/${roomId}`)
      .then((res) => {
        setMessages(res.data.messages || []);
      })
      .catch((err) => console.error('Error loading messages:', err))
      .finally(() => {
        if (showLoader) setLoading(false);
      });
  };

  useEffect(() => {
    fetchMessages(true);
    const interval = setInterval(() => {
      fetchMessages(false);
    }, 3000);
    return () => clearInterval(interval);
  }, [roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || sending) return;

    const textToSend = inputText.trim();
    setInputText('');
    setSending(true);

    try {
      const res = await api.post(`/bondhon/messages/${roomId}`, { content: textToSend });
      if (res.data.userMessage) {
        setMessages(prev => [...prev, res.data.userMessage]);
      }
      if (res.data.mentorMessage) {
        setTimeout(() => {
          setMessages(prev => {
            if (prev.some(m => m.timestamp === res.data.mentorMessage.timestamp && m.content === res.data.mentorMessage.content)) {
              return prev;
            }
            return [...prev, res.data.mentorMessage];
          });
        }, 500);
      }
    } catch (err) {
      alert('বার্তা পাঠানো যায়নি। আবার চেষ্টা করুন।');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-10">
        <div className="w-6 h-6 border-2 border-[#1A6B4A] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-stone-500 mt-2 font-medium">বার্তা লোড হচ্ছে...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[400px] bg-stone-50 rounded-2xl border border-black/5 overflow-hidden shadow-inner">
      {/* Console Area */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {messages.length === 0 ? (
          <p className="text-center text-xs text-stone-400 my-auto font-medium">
            মেন্টরের সাথে কথোপকথন শুরু করতে বার্তা লিখুন।
          </p>
        ) : (
          messages.map((msg, index) => {
            const isMe = msg.senderId === currentUserId || msg.senderName === 'শিক্ষার্থী';
            return (
              <div
                key={msg._id || index}
                className={`flex flex-col max-w-[75%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}
              >
                <span className="text-[10px] text-stone-500 mb-0.5 font-semibold px-1">
                  {msg.senderName}
                </span>
                <div
                  className={`p-3 rounded-2xl text-xs font-medium leading-relaxed ${
                    isMe
                      ? 'bg-[#1A6B4A] text-white rounded-tr-none'
                      : 'bg-white text-[#1A1208] border border-black/5 rounded-tl-none shadow-sm'
                  }`}
                >
                  {msg.content}
                </div>
                <span className="text-[9px] text-stone-400 mt-0.5 px-1 font-medium">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="bg-white border-t border-black/5 p-3 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="আপনার বার্তা লিখুন..."
          className="flex-1 rounded-xl px-4 py-2 text-xs border border-stone-200 outline-none focus:border-[#1A6B4A]"
          disabled={sending}
        />
        <button
          type="submit"
          disabled={sending || !inputText.trim()}
          className="bg-[#1A6B4A] text-white px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
        >
          {sending ? '...' : 'পাঠান'}
        </button>
      </form>
    </div>
  );
}
