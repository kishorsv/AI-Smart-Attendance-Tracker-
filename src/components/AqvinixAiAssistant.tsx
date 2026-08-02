import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';
import {
  Sparkles,
  Send,
  X,
  Bot,
  User as UserIcon,
  Loader2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Globe,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  RotateCcw,
  Plus,
  Compass,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Calendar,
  CreditCard,
  BookOpen,
  FileText,
  Clock,
  Zap,
  Activity,
  Award,
  Layers,
  ChevronRight,
  MessageSquare
} from 'lucide-react';

interface AqvinixAiAssistantProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tabId: string) => void;
  onOpenModal: (modalType: 'qr' | 'geo' | 'face' | 'ai_predict') => void;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  suggestedActions?: Array<{ label: string; actionType: string; payload?: string }>;
}

const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'hi', name: 'Hindi', native: 'हिंदी' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം' },
  { code: 'mr', name: 'Marathi', native: 'मराठी' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { code: 'ur', name: 'Urdu', native: 'اردو' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'ko', name: 'Korean', native: '한국어' },
  { code: 'zh', name: 'Chinese', native: '中文' },
  { code: 'ar', name: 'Arabic', native: 'العربية' }
];

export const AqvinixAiAssistant: React.FC<AqvinixAiAssistantProps> = ({
  user,
  isOpen,
  onClose,
  onNavigateTab,
  onOpenModal
}) => {
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('English');
  const [isListening, setIsListening] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Initial welcome greeting tailored to user role & language
  const getInitialGreeting = (role: string, name: string) => {
    if (role === 'student') {
      return `Welcome ${name}! I am **AQVINIX AI**, your intelligent college ERP assistant. Ask me anything about your attendance %, today's timetable, fee balances, exam schedules, or leave applications!`;
    } else if (role === 'teacher') {
      return `Welcome Professor ${name}! I am **AQVINIX AI**. How can I help you today with Dynamic QR attendance generation, uploading internal marks, class schedules, or departmental reports?`;
    } else if (role === 'parent') {
      return `Hello ${name}! I am **AQVINIX AI**. I can provide live updates on Jordan's attendance today, upcoming fee deadlines, exam timetables, and campus announcements.`;
    }
    return `AQVINIX AI Enterprise Assistant ready. How can I assist with campus analytics, student records, department reports, or system administration?`;
  };

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem(`aqvinix_chat_history_${user.id}`);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [
      {
        id: 'welcome_1',
        sender: 'ai',
        text: getInitialGreeting(user.role, user.name),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedActions: user.role === 'student' ? [
          { label: "📊 What is my attendance %?", actionType: "send_prompt", payload: "What is my attendance percentage?" },
          { label: "📅 Show today's timetable", actionType: "send_prompt", payload: "Show today's timetable" },
          { label: "💳 Check my fee balance", actionType: "send_prompt", payload: "What is my fee balance?" },
          { label: "📝 Apply for leave", actionType: "send_prompt", payload: "How do I apply for leave?" }
        ] : user.role === 'teacher' ? [
          { label: "⚡ How do I mark attendance?", actionType: "send_prompt", payload: "How do I mark attendance?" },
          { label: "🎓 How do I upload marks?", actionType: "send_prompt", payload: "How do I upload marks?" },
          { label: "📄 Generate attendance reports", actionType: "send_prompt", payload: "Generate attendance reports" }
        ] : [
          { label: "📊 View Attendance Summary", actionType: "send_prompt", payload: "What is the overall attendance?" },
          { label: "💳 View Fee Status", actionType: "send_prompt", payload: "What are the fee details?" }
        ]
      }
    ];
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Save chat history to localStorage
  useEffect(() => {
    localStorage.setItem(`aqvinix_chat_history_${user.id}`, JSON.stringify(messages));
  }, [messages, user.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen, isFullScreen]);

  // Handle Speech Recognition (Voice Input)
  const handleToggleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please try Chrome or Edge.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      // Map language selection code
      const langObj = SUPPORTED_LANGUAGES.find(l => l.name === selectedLanguage);
      recognition.lang = langObj ? langObj.code : 'en-US';

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  // Handle Text-To-Speech (Speech Synthesis)
  const handleSpeak = (msgId: string, text: string) => {
    if (!('speechSynthesis' in window)) return;

    if (speakingMessageId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Clean markdown formatting before speaking
    const cleanText = text.replace(/[*_#`~]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.onend = () => setSpeakingMessageId(null);
    utterance.onerror = () => setSpeakingMessageId(null);

    setSpeakingMessageId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  // Copy message text
  const handleCopy = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Clear chat history
  const handleClearHistory = () => {
    const freshGreeting: ChatMessage = {
      id: `welcome_${Date.now()}`,
      sender: 'ai',
      text: getInitialGreeting(user.role, user.name),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([freshGreeting]);
  };

  // Main message submit
  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `msg_usr_${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          messages: messages.concat(userMsg),
          language: selectedLanguage,
          context: {
            userName: user.name,
            role: user.role,
            attendanceRate: user.attendanceRate,
            department: user.department,
            collegeName: "AQVINIX Institute of Technology"
          }
        })
      });

      if (!response.ok) throw new Error("AQVINIX AI busy");

      const data = await response.json();

      const aiMsg: ChatMessage = {
        id: `msg_ai_${Date.now()}`,
        sender: 'ai',
        text: data.reply || "AQVINIX AI processed your query.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedActions: data.suggestedActions
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const fallbackMsg: ChatMessage = {
        id: `msg_err_${Date.now()}`,
        sender: 'ai',
        text: `AQVINIX AI Assistance: Regarding "${query}": Students must maintain 75% attendance. You can check timetables, pay fees, or apply for leave directly from the sidebar tabs.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Execute quick action
  const handleActionClick = (action: { label: string; actionType: string; payload?: string }) => {
    if (action.actionType === 'send_prompt' && action.payload) {
      handleSend(action.payload);
    } else if (action.actionType === 'nav_tab' && action.payload) {
      onNavigateTab(action.payload);
      if (!isFullScreen) onClose();
    } else if (action.actionType === 'open_qr') {
      onOpenModal('qr');
      if (!isFullScreen) onClose();
    } else if (action.actionType === 'open_geo') {
      onOpenModal('geo');
      if (!isFullScreen) onClose();
    } else if (action.actionType === 'open_face') {
      onOpenModal('face');
      if (!isFullScreen) onClose();
    } else if (action.actionType === 'open_ai_modal') {
      onOpenModal('ai_predict');
      if (!isFullScreen) onClose();
    }
  };

  // Role-based Prompts Presets
  const rolePresets = {
    student: [
      "What is my attendance percentage?",
      "Show today's timetable",
      "What assignments are due?",
      "What is my fee balance?",
      "When is my next exam?",
      "How do I apply for leave?",
      "Download attendance report"
    ],
    teacher: [
      "How do I mark attendance?",
      "How do I upload marks?",
      "Show today's schedule",
      "How do I send announcements?",
      "Generate attendance reports"
    ],
    parent: [
      "Has my child attended today's classes?",
      "What is the attendance percentage?",
      "Are there any fee reminders?",
      "Any new announcements?"
    ],
    admin: [
      "Generate attendance analytics",
      "Show department reports",
      "Create a new semester",
      "Import student records",
      "View system health"
    ]
  }[user.role] || [];

  if (!isOpen) return null;

  return (
    <div
      className={`fixed z-50 transition-all duration-300 ${
        isFullScreen
          ? 'inset-0 bg-[#020203]/95 backdrop-blur-2xl p-4 sm:p-6 flex flex-col'
          : 'fixed inset-y-0 right-0 w-full sm:w-[480px] bg-[#0A0A0B] border-l border-zinc-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200'
      }`}
    >
      {/* Container Card Header */}
      <div className={`p-4 border-b border-zinc-800 flex items-center justify-between bg-[#0A0A0B] ${isFullScreen ? 'rounded-2xl border border-zinc-800 mb-4' : ''}`}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-indigo-500 text-black shadow-lg shadow-amber-500/20 font-black">
              <Sparkles className="w-5 h-5 text-black animate-pulse" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#0A0A0B] animate-ping" />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#0A0A0B]" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white font-mono tracking-tight">AQVINIX AI</h3>
              <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/30">
                ENTERPRISE ERP
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 font-mono italic">
              "Your Intelligent College Assistant – Anytime, Anywhere."
            </p>
          </div>
        </div>

        {/* Top Header Actions */}
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <div className="relative flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#020203] border border-zinc-800 text-xs font-mono text-zinc-300">
            <Globe className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="bg-transparent text-[11px] text-white focus:outline-none cursor-pointer font-sans"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.name} className="bg-[#0A0A0B] text-white">
                  {lang.native} ({lang.name})
                </option>
              ))}
            </select>
          </div>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="p-2 rounded-xl bg-[#020203] hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors border border-zinc-800 hidden sm:flex"
            title={isFullScreen ? "Minimize to Drawer" : "Expand to Full AI Workspace"}
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Reset Chat */}
          <button
            onClick={handleClearHistory}
            className="p-2 rounded-xl bg-[#020203] hover:bg-zinc-800 text-zinc-400 hover:text-amber-400 transition-colors border border-zinc-800"
            title="Clear Chat History"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#020203] hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors border border-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area (Layout adapts to Drawer vs Fullscreen) */}
      <div className={`flex-1 flex overflow-hidden ${isFullScreen ? 'gap-6' : ''}`}>
        
        {/* Left Sidebar Session Column (Visible in Fullscreen Mode) */}
        {isFullScreen && (
          <div className="w-64 bg-[#0A0A0B] rounded-2xl border border-zinc-800 p-4 hidden lg:flex flex-col justify-between font-mono text-xs">
            <div className="space-y-4">
              <button
                onClick={handleClearHistory}
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
              >
                <Plus className="w-4 h-4" /> New Conversation
              </button>

              <div>
                <div className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-2">
                  AQVINIX Capabilities
                </div>
                <div className="space-y-1.5 text-zinc-400 text-[11px]">
                  <div className="p-2 rounded-xl bg-[#020203] border border-zinc-800 flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Academic & Fee Records
                  </div>
                  <div className="p-2 rounded-xl bg-[#020203] border border-zinc-800 flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Dynamic QR & Geofencing
                  </div>
                  <div className="p-2 rounded-xl bg-[#020203] border border-zinc-800 flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Multi-Language Support
                  </div>
                  <div className="p-2 rounded-xl bg-[#020203] border border-zinc-800 flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-400" /> Instant Leave Processing
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#020203] border border-zinc-800 space-y-1">
              <div className="text-[10px] text-zinc-500 uppercase font-bold">Active User</div>
              <div className="text-xs font-bold text-white">{user.name}</div>
              <div className="text-[10px] text-amber-400 uppercase font-bold">{user.role}</div>
            </div>
          </div>
        )}

        {/* Center Stream & Chat Canvas */}
        <div className="flex-1 flex flex-col bg-[#020203] rounded-2xl border border-zinc-800 overflow-hidden">
          
          {/* Messages Stream Container */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 ${m.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar Icon */}
                <div className={`w-8 h-8 rounded-2xl shrink-0 flex items-center justify-center text-xs shadow-md ${
                  m.sender === 'user'
                    ? 'bg-white text-black font-black'
                    : 'bg-gradient-to-tr from-amber-500 to-amber-400 text-black font-bold'
                }`}>
                  {m.sender === 'user' ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Box */}
                <div className={`max-w-[85%] rounded-3xl p-4 text-xs leading-relaxed space-y-2 ${
                  m.sender === 'user'
                    ? 'bg-white text-black font-medium rounded-tr-none'
                    : 'bg-[#0A0A0B] border border-zinc-800 text-zinc-200 rounded-tl-none shadow-xl'
                }`}>
                  {/* Text Content */}
                  <div className="whitespace-pre-wrap font-sans text-xs leading-relaxed">
                    {m.text}
                  </div>

                  {/* Quick Action Embedded Buttons inside AI response */}
                  {m.sender === 'ai' && m.suggestedActions && m.suggestedActions.length > 0 && (
                    <div className="pt-2 border-t border-zinc-800/80 flex flex-wrap gap-2">
                      {m.suggestedActions.map((act, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleActionClick(act)}
                          className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-amber-400 hover:text-black border border-zinc-800 font-mono text-[10px] font-bold text-amber-400 transition-all flex items-center gap-1.5"
                        >
                          {act.label} <ChevronRight className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Message Toolbar: Timestamp, Copy, Speak */}
                  <div className={`flex items-center justify-between text-[9px] font-mono pt-1 ${
                    m.sender === 'user' ? 'text-zinc-500' : 'text-zinc-500'
                  }`}>
                    <span>{m.timestamp}</span>

                    {m.sender === 'ai' && (
                      <div className="flex items-center gap-2">
                        {/* Copy Button */}
                        <button
                          onClick={() => handleCopy(m.id, m.text)}
                          className="p-1 hover:text-white transition-colors"
                          title="Copy Response"
                        >
                          {copiedId === m.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>

                        {/* Speech Synthesis Readout Button */}
                        <button
                          onClick={() => handleSpeak(m.id, m.text)}
                          className={`p-1 transition-colors ${speakingMessageId === m.id ? 'text-amber-400 animate-pulse' : 'hover:text-white'}`}
                          title="Read Out Loud"
                        >
                          {speakingMessageId === m.id ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3 text-xs text-zinc-400 p-3 bg-[#0A0A0B] border border-zinc-800 rounded-2xl w-fit font-mono animate-pulse">
                <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                <span>AQVINIX AI is consulting ERP knowledge base...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Preset Prompts Bar */}
          <div className="px-4 py-2 border-t border-zinc-800 bg-[#0A0A0B] flex gap-2 overflow-x-auto">
            {rolePresets.map((p, i) => (
              <button
                key={i}
                onClick={() => handleSend(p)}
                className="px-3 py-1.5 rounded-full bg-[#020203] hover:bg-zinc-800 border border-zinc-800 text-[10px] text-zinc-300 font-mono whitespace-nowrap transition-all hover:border-amber-400/50"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Controls */}
          <div className="p-3 sm:p-4 border-t border-zinc-800 bg-[#0A0A0B]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              {/* Mic Voice Input Button */}
              <button
                type="button"
                onClick={handleToggleVoiceInput}
                className={`p-3 rounded-2xl border transition-all ${
                  isListening
                    ? 'bg-rose-500 text-white border-rose-400 animate-bounce'
                    : 'bg-[#020203] hover:bg-zinc-800 text-zinc-400 hover:text-white border-zinc-800'
                }`}
                title={isListening ? "Listening... Speak now" : "Start Voice Input"}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                placeholder={isListening ? "Listening to your voice..." : `Ask AQVINIX AI in ${selectedLanguage}...`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-4 py-3 rounded-2xl bg-[#020203] border border-zinc-800 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-amber-400 font-sans"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="p-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 text-black hover:opacity-90 disabled:opacity-40 transition-all font-bold shadow-md shadow-amber-500/10"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

        {/* Right Stats & Intelligence Column (Visible in Fullscreen Mode) */}
        {isFullScreen && (
          <div className="w-80 bg-[#0A0A0B] rounded-2xl border border-zinc-800 p-5 hidden xl:flex flex-col space-y-5 font-mono text-xs">
            <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-800 pb-3">
              <Activity className="w-4 h-4 text-amber-400" /> ERP Live Snapshot
            </div>

            {/* Attendance Meter Card */}
            <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 space-y-2">
              <div className="text-[10px] text-zinc-400 uppercase font-bold">Attendance Rate</div>
              <div className="text-2xl font-black text-white">{user.attendanceRate}%</div>
              <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden border border-zinc-800">
                <div
                  className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full rounded-full"
                  style={{ width: `${user.attendanceRate}%` }}
                />
              </div>
              <div className="text-[10px] text-emerald-400 font-bold">75% Mandatory Threshold Passed</div>
            </div>

            {/* Quick Action Navigation Buttons */}
            <div className="space-y-2 pt-2">
              <div className="text-[10px] text-zinc-500 uppercase font-bold">Quick Actions</div>
              <button
                onClick={() => { onNavigateTab('calendar'); onClose(); }}
                className="w-full p-3 rounded-xl bg-[#020203] hover:bg-zinc-800 border border-zinc-800 text-left text-zinc-300 hover:text-white flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-emerald-400" /> Attendance Calendar</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
              </button>
              <button
                onClick={() => { onNavigateTab('fees'); onClose(); }}
                className="w-full p-3 rounded-xl bg-[#020203] hover:bg-zinc-800 border border-zinc-800 text-left text-zinc-300 hover:text-white flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2"><CreditCard className="w-4 h-4 text-amber-400" /> Fee Dues & Payments</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
              </button>
              <button
                onClick={() => { onNavigateTab('timetable'); onClose(); }}
                className="w-full p-3 rounded-xl bg-[#020203] hover:bg-zinc-800 border border-zinc-800 text-left text-zinc-300 hover:text-white flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2"><Clock className="w-4 h-4 text-sky-400" /> Today's Timetable</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
              </button>
              <button
                onClick={() => { onNavigateTab('leaves'); onClose(); }}
                className="w-full p-3 rounded-xl bg-[#020203] hover:bg-zinc-800 border border-zinc-800 text-left text-zinc-300 hover:text-white flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2"><FileText className="w-4 h-4 text-indigo-400" /> Leave Portal</span>
                <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
