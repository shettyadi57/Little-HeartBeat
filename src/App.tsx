import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  User, 
  Activity, 
  Utensils, 
  Baby, 
  AlertTriangle, 
  MessageCircle, 
  FileText, 
  Share2, 
  ChevronRight, 
  Send,
  Plus,
  ArrowLeft,
  Loader2,
  Stethoscope
} from 'lucide-react';
import { UserProfile, AIResponse, RiskLevel } from './types';
import { getAIResponse } from './services/geminiService';

const INITIAL_PROFILE: UserProfile = {
  name: '',
  age: '',
  month: '',
  region: '',
  bp: '',
  sugar: ''
};

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('maternal_profile');
    return saved ? JSON.parse(saved) : INITIAL_PROFILE;
  });
  const [isProfileComplete, setIsProfileComplete] = useState(!!profile.name);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; content: string; data?: AIResponse }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'dashboard' | 'report' | 'community'>('chat');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('maternal_profile', JSON.stringify(profile));
    setIsProfileComplete(true);
    setMessages([{
      role: 'ai',
      content: `Hello ${profile.name}! I'm Little Heartbeat, your caring assistant. How are you feeling today?`,
    }]);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const response = await getAIResponse(profile, userMsg);
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: response.translated_response || response.emotion,
        data: response 
      }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'ai', 
        content: "I'm sorry, I'm having a little trouble connecting. Please try again." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const getRiskColor = (risk: RiskLevel) => {
    switch (risk) {
      case 'High': return 'text-red-600 bg-red-50 border-red-200';
      case 'Medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  if (!isProfileComplete) {
    return (
      <div className="min-h-screen bg-[#FFF5F7] flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-[2rem] shadow-xl w-full max-w-md border border-pink-100"
        >
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mb-4">
              <Heart className="text-pink-500 fill-pink-500" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Little Heartbeat</h1>
            <p className="text-gray-500 text-center mt-2">Let's set up your maternal health profile</p>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 ml-1">Your Name</label>
              <input
                required
                type="text"
                placeholder="e.g. Sarah"
                className="w-full p-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-pink-300 transition-all"
                value={profile.name}
                onChange={e => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-600 ml-1">Age</label>
                <input
                  required
                  type="number"
                  placeholder="Years"
                  className="w-full p-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-pink-300 transition-all"
                  value={profile.age}
                  onChange={e => setProfile({ ...profile, age: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-600 ml-1">Month</label>
                <input
                  required
                  type="number"
                  min="1"
                  max="9"
                  placeholder="1-9"
                  className="w-full p-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-pink-300 transition-all"
                  value={profile.month}
                  onChange={e => setProfile({ ...profile, month: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 ml-1">Region</label>
              <input
                required
                type="text"
                placeholder="e.g. South Asia, Europe"
                className="w-full p-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-pink-300 transition-all"
                value={profile.region}
                onChange={e => setProfile({ ...profile, region: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-600 ml-1">BP (e.g. 120/80)</label>
                <input
                  type="text"
                  placeholder="BP"
                  className="w-full p-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-pink-300 transition-all"
                  value={profile.bp}
                  onChange={e => setProfile({ ...profile, bp: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-600 ml-1">Sugar (mg/dL)</label>
                <input
                  type="text"
                  placeholder="Sugar"
                  className="w-full p-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-pink-300 transition-all"
                  value={profile.sugar}
                  onChange={e => setProfile({ ...profile, sugar: e.target.value })}
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-pink-200 mt-4 flex items-center justify-center gap-2"
            >
              Start Journey <ChevronRight size={20} />
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  const latestAIResponse = [...messages].reverse().find(m => m.role === 'ai' && m.data)?.data;

  return (
    <div className="min-h-screen bg-[#FFF5F7] flex flex-col font-sans max-w-2xl mx-auto shadow-2xl">
      {/* Header */}
      <header className="bg-white p-6 rounded-b-[2.5rem] shadow-sm border-b border-pink-50 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
            <Heart className="text-pink-500 fill-pink-500" size={20} />
          </div>
          <div>
            <h2 className="font-bold text-gray-800">Little Heartbeat</h2>
            <p className="text-xs text-green-500 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              Caring for {profile.name}
            </p>
          </div>
        </div>
        <button 
          onClick={() => setIsProfileComplete(false)}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <User size={20} className="text-gray-400" />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 space-y-6 pb-24">
        {activeTab === 'chat' && (
          <div className="space-y-4">
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] p-4 rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-pink-500 text-white rounded-tr-none' 
                    : 'bg-white text-gray-800 shadow-sm border border-pink-50 rounded-tl-none'
                }`}>
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                  {msg.data && (
                    <div className="mt-3 pt-3 border-t border-pink-50 space-y-2">
                      <div className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full inline-block ${getRiskColor(msg.data.risk)}`}>
                        {msg.data.risk} Risk
                      </div>
                      <p className="text-xs text-gray-500 italic">{msg.data.reason}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-pink-50">
                  <Loader2 className="animate-spin text-pink-400" size={20} />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Risk Card */}
            <div className={`p-6 rounded-3xl border ${latestAIResponse ? getRiskColor(latestAIResponse.risk) : 'bg-white border-pink-100'}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold flex items-center gap-2">
                  <Activity size={20} /> Current Health Status
                </h3>
                <span className="text-xs font-bold uppercase tracking-widest">{latestAIResponse?.risk || 'Calculating...'}</span>
              </div>
              <p className="text-sm mb-4">{latestAIResponse?.reason || "I'll update this once we chat more!"}</p>
              {latestAIResponse?.steps && (
                <div className="space-y-2">
                  {latestAIResponse.steps.map((step, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <div className="w-5 h-5 rounded-full bg-white/50 flex items-center justify-center text-[10px] font-bold mt-0.5">
                        {i + 1}
                      </div>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Baby Development */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-pink-50">
              <div className="flex items-center gap-2 mb-4 text-pink-500 font-bold">
                <Baby size={20} /> Baby's Growth
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                {latestAIResponse?.baby || `In month ${profile.month}, your baby is growing fast! They are starting to move more and their little heart is beating strong.`}
              </p>
            </div>

            {/* Diet Plan */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-50 p-4 rounded-3xl border border-green-100">
                <h4 className="text-xs font-bold text-green-700 mb-2 flex items-center gap-1">
                  <Utensils size={14} /> Good to Eat
                </h4>
                <ul className="text-xs text-green-800 space-y-1">
                  {(latestAIResponse?.diet.eat || ['Leafy greens', 'Fresh fruits']).map((item, i) => (
                    <li key={i} className="flex items-center gap-1">
                      <Plus size={10} /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-red-50 p-4 rounded-3xl border border-red-100">
                <h4 className="text-xs font-bold text-red-700 mb-2 flex items-center gap-1">
                  <AlertTriangle size={14} /> Avoid
                </h4>
                <ul className="text-xs text-red-800 space-y-1">
                  {(latestAIResponse?.diet.avoid || ['Raw seafood', 'Too much caffeine']).map((item, i) => (
                    <li key={i} className="flex items-center gap-1">
                      <span className="w-1 h-1 bg-red-400 rounded-full" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'report' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-pink-50">
              <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                <FileText size={20} className="text-pink-500" /> Report Analyser
              </h3>
              <p className="text-sm text-gray-500 mb-4">Paste your medical report text here and I'll simplify it for you.</p>
              <textarea 
                className="w-full h-40 p-4 rounded-2xl bg-gray-50 border-none focus:ring-2 focus:ring-pink-300 transition-all text-sm"
                placeholder="Paste report text here..."
                onChange={(e) => setInput(e.target.value)}
              />
              <button 
                onClick={() => handleSendMessage()}
                disabled={isLoading}
                className="w-full bg-pink-500 text-white font-bold py-3 rounded-2xl mt-4 flex items-center justify-center gap-2"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : <><Stethoscope size={20} /> Analyse Report</>}
              </button>
            </div>
            {latestAIResponse?.report_summary && (
              <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
                <h4 className="font-bold text-blue-800 mb-2">Summary</h4>
                <p className="text-sm text-blue-900">{latestAIResponse.report_summary}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'community' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-pink-50">
              <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                <Share2 size={20} className="text-pink-500" /> Community Support
              </h3>
              <p className="text-sm text-gray-500 mb-4">Need inspiration for a blog post or want to share your journey?</p>
              <button 
                onClick={() => {
                  setInput("Generate a blog post idea for me to share my experience.");
                  handleSendMessage();
                }}
                disabled={isLoading}
                className="w-full bg-pink-100 text-pink-600 font-bold py-3 rounded-2xl flex items-center justify-center gap-2"
              >
                Generate Post Idea
              </button>
            </div>
            {latestAIResponse?.blog_post && (
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-pink-100 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-pink-500" />
                <p className="text-sm text-gray-800 italic">"{latestAIResponse.blog_post}"</p>
                <button className="mt-4 text-xs font-bold text-pink-500 flex items-center gap-1 uppercase tracking-widest">
                  <Share2 size={12} /> Share to Community
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Panic Button Reassurance (Floating if needed) */}
      <AnimatePresence>
        {latestAIResponse?.risk === 'High' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed bottom-24 left-4 right-4 bg-red-600 text-white p-4 rounded-2xl shadow-2xl z-20 flex items-center gap-3"
          >
            <AlertTriangle size={24} className="shrink-0" />
            <div className="flex-1">
              <p className="text-xs font-bold uppercase">Emergency Alert</p>
              <p className="text-sm font-medium">Please contact your doctor or go to the hospital immediately.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Disclaimer */}
      <div className="bg-white/80 backdrop-blur-sm p-2 text-center border-t border-pink-50">
        <p className="text-[10px] text-gray-400 font-medium">This is not a medical diagnosis.</p>
      </div>

      {/* Navigation Bar */}
      <nav className="bg-white p-4 rounded-t-[2.5rem] shadow-[0_-4px_20px_rgba(0,0,0,0.05)] border-t border-pink-50 flex items-center justify-around sticky bottom-0 z-10">
        <button 
          onClick={() => setActiveTab('chat')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'chat' ? 'text-pink-500 scale-110' : 'text-gray-400'}`}
        >
          <MessageCircle size={24} />
          <span className="text-[10px] font-bold uppercase">Chat</span>
        </button>
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'dashboard' ? 'text-pink-500 scale-110' : 'text-gray-400'}`}
        >
          <Activity size={24} />
          <span className="text-[10px] font-bold uppercase">Health</span>
        </button>
        <button 
          onClick={() => setActiveTab('report')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'report' ? 'text-pink-500 scale-110' : 'text-gray-400'}`}
        >
          <FileText size={24} />
          <span className="text-[10px] font-bold uppercase">Report</span>
        </button>
        <button 
          onClick={() => setActiveTab('community')}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'community' ? 'text-pink-500 scale-110' : 'text-gray-400'}`}
        >
          <Share2 size={24} />
          <span className="text-[10px] font-bold uppercase">Post</span>
        </button>
      </nav>

      {/* Chat Input (Only visible in chat tab) */}
      {activeTab === 'chat' && (
        <div className="absolute bottom-20 left-0 right-0 p-4 bg-transparent pointer-events-none">
          <form 
            onSubmit={handleSendMessage}
            className="bg-white p-2 rounded-full shadow-lg border border-pink-100 flex items-center gap-2 pointer-events-auto"
          >
            <input
              type="text"
              placeholder="Ask me anything..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-sm px-4"
              value={input}
              onChange={e => setInput(e.target.value)}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              className="w-10 h-10 bg-pink-500 text-white rounded-full flex items-center justify-center hover:bg-pink-600 transition-colors disabled:bg-gray-200"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
