import React, { useState, useEffect, useRef } from 'react';
import { User, UserRole } from '../types';
import {
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  X,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Radio,
  Zap
} from 'lucide-react';

interface GlobalVoiceListenerProps {
  isListening: boolean;
  onToggleListening: () => void;
  activeUser: User;
  onNavigateTab: (tabId: string) => void;
  onOpenModal: (modalType: 'qr' | 'geo' | 'face' | 'ai_predict' | 'settings' | 'login' | 'workspace' | 'command_palette' | 'ai_chat') => void;
  onSelectRole: (role: UserRole) => void;
  onToggleTheme: () => void;
  soundEnabled?: boolean;
}

interface CommandMatch {
  phrase: string;
  actionName: string;
  execute: () => void;
}

export const GlobalVoiceListener: React.FC<GlobalVoiceListenerProps> = ({
  isListening,
  onToggleListening,
  activeUser,
  onNavigateTab,
  onOpenModal,
  onSelectRole,
  onToggleTheme,
  soundEnabled = true
}) => {
  const [transcript, setTranscript] = useState<string>('');
  const [lastExecutedCommand, setLastExecutedCommand] = useState<{ query: string; action: string; time: string } | null>(null);
  const [unrecognizedQuery, setUnrecognizedQuery] = useState<string | null>(null);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);

  // Play spoken voice confirmation feedback
  const speakFeedback = (text: string) => {
    if (!soundEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.1;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
    }
  };

  // Match voice input against supported natural language command rules
  const processVoiceCommand = (rawText: string) => {
    const text = rawText.toLowerCase().trim();
    setTranscript(rawText);

    if (!text) return;

    let matchedActionName = '';
    let matchedExecute: (() => void) | null = null;

    // Command rules lookup array
    const commands: CommandMatch[] = [
      // Major Tab: Attendance Calendar
      {
        phrase: 'go to calendar',
        actionName: 'Navigated to Attendance Calendar',
        execute: () => onNavigateTab('calendar')
      },
      {
        phrase: 'navigate to calendar',
        actionName: 'Navigated to Attendance Calendar',
        execute: () => onNavigateTab('calendar')
      },
      {
        phrase: 'open calendar',
        actionName: 'Navigated to Attendance Calendar',
        execute: () => onNavigateTab('calendar')
      },
      {
        phrase: 'show calendar',
        actionName: 'Navigated to Attendance Calendar',
        execute: () => onNavigateTab('calendar')
      },
      {
        phrase: 'calendar tab',
        actionName: 'Navigated to Attendance Calendar',
        execute: () => onNavigateTab('calendar')
      },
      {
        phrase: 'view attendance',
        actionName: 'Navigated to Attendance Calendar',
        execute: () => onNavigateTab('calendar')
      },
      {
        phrase: 'attendance calendar',
        actionName: 'Navigated to Attendance Calendar',
        execute: () => onNavigateTab('calendar')
      },

      // Major Tab: Overview / Dashboard
      {
        phrase: 'go to overview',
        actionName: 'Navigated to Overview Dashboard',
        execute: () => onNavigateTab('overview')
      },
      {
        phrase: 'navigate to overview',
        actionName: 'Navigated to Overview Dashboard',
        execute: () => onNavigateTab('overview')
      },
      {
        phrase: 'open overview',
        actionName: 'Navigated to Overview Dashboard',
        execute: () => onNavigateTab('overview')
      },
      {
        phrase: 'overview tab',
        actionName: 'Navigated to Overview Dashboard',
        execute: () => onNavigateTab('overview')
      },
      {
        phrase: 'go to dashboard',
        actionName: 'Navigated to Overview Dashboard',
        execute: () => onNavigateTab('overview')
      },
      {
        phrase: 'navigate to dashboard',
        actionName: 'Navigated to Overview Dashboard',
        execute: () => onNavigateTab('overview')
      },
      {
        phrase: 'open dashboard',
        actionName: 'Navigated to Overview Dashboard',
        execute: () => onNavigateTab('overview')
      },
      {
        phrase: 'dashboard tab',
        actionName: 'Navigated to Overview Dashboard',
        execute: () => onNavigateTab('overview')
      },
      {
        phrase: 'go home',
        actionName: 'Navigated to Overview Dashboard',
        execute: () => onNavigateTab('overview')
      },

      // Major Tab: Timetable & Schedule
      {
        phrase: 'go to timetable',
        actionName: 'Opened Smart Timetable',
        execute: () => onNavigateTab('timetable')
      },
      {
        phrase: 'navigate to timetable',
        actionName: 'Opened Smart Timetable',
        execute: () => onNavigateTab('timetable')
      },
      {
        phrase: 'open timetable',
        actionName: 'Opened Smart Timetable',
        execute: () => onNavigateTab('timetable')
      },
      {
        phrase: 'show timetable',
        actionName: 'Opened Smart Timetable',
        execute: () => onNavigateTab('timetable')
      },
      {
        phrase: 'timetable tab',
        actionName: 'Opened Smart Timetable',
        execute: () => onNavigateTab('timetable')
      },
      {
        phrase: 'go to schedule',
        actionName: 'Opened Smart Timetable',
        execute: () => onNavigateTab('timetable')
      },
      {
        phrase: 'class schedule',
        actionName: 'Opened Smart Timetable',
        execute: () => onNavigateTab('timetable')
      },

      // Major Tab: Fee Management
      {
        phrase: 'go to fees',
        actionName: 'Opened Fee Management',
        execute: () => onNavigateTab('fees')
      },
      {
        phrase: 'navigate to fees',
        actionName: 'Opened Fee Management',
        execute: () => onNavigateTab('fees')
      },
      {
        phrase: 'open fees',
        actionName: 'Opened Fee Management',
        execute: () => onNavigateTab('fees')
      },
      {
        phrase: 'fees tab',
        actionName: 'Opened Fee Management',
        execute: () => onNavigateTab('fees')
      },
      {
        phrase: 'fee balance',
        actionName: 'Opened Fee Management',
        execute: () => onNavigateTab('fees')
      },
      {
        phrase: 'pay fees',
        actionName: 'Opened Fee Management',
        execute: () => onNavigateTab('fees')
      },

      // Major Tab: Academic Records
      {
        phrase: 'go to academics',
        actionName: 'Opened Academic Records',
        execute: () => onNavigateTab('academics')
      },
      {
        phrase: 'navigate to academics',
        actionName: 'Opened Academic Records',
        execute: () => onNavigateTab('academics')
      },
      {
        phrase: 'open academics',
        actionName: 'Opened Academic Records',
        execute: () => onNavigateTab('academics')
      },
      {
        phrase: 'academics tab',
        actionName: 'Opened Academic Records',
        execute: () => onNavigateTab('academics')
      },
      {
        phrase: 'show marks',
        actionName: 'Opened Academic Records',
        execute: () => onNavigateTab('academics')
      },
      {
        phrase: 'grades',
        actionName: 'Opened Academic Records',
        execute: () => onNavigateTab('academics')
      },

      // Major Tab: Leave Requests / Management
      {
        phrase: 'go to leaves',
        actionName: 'Opened Leave Management',
        execute: () => onNavigateTab('leaves')
      },
      {
        phrase: 'navigate to leaves',
        actionName: 'Opened Leave Management',
        execute: () => onNavigateTab('leaves')
      },
      {
        phrase: 'open leaves',
        actionName: 'Opened Leave Management',
        execute: () => onNavigateTab('leaves')
      },
      {
        phrase: 'leaves tab',
        actionName: 'Opened Leave Management',
        execute: () => onNavigateTab('leaves')
      },
      {
        phrase: 'apply leave',
        actionName: 'Opened Leave Management',
        execute: () => onNavigateTab('leaves')
      },

      // Major Tab: Reports & Exporter
      {
        phrase: 'go to reports',
        actionName: 'Opened Reports & Exporter',
        execute: () => onNavigateTab('reports')
      },
      {
        phrase: 'navigate to reports',
        actionName: 'Opened Reports & Exporter',
        execute: () => onNavigateTab('reports')
      },
      {
        phrase: 'open reports',
        actionName: 'Opened Reports & Exporter',
        execute: () => onNavigateTab('reports')
      },
      {
        phrase: 'reports tab',
        actionName: 'Opened Reports & Exporter',
        execute: () => onNavigateTab('reports')
      },
      {
        phrase: 'generate report',
        actionName: 'Opened Reports & Exporter',
        execute: () => onNavigateTab('reports')
      },
      {
        phrase: 'export report',
        actionName: 'Opened Reports & Exporter',
        execute: () => onNavigateTab('reports')
      },

      // Major Tab: Campus Digital Twin / Map
      {
        phrase: 'go to campus map',
        actionName: 'Opened Campus Digital Twin',
        execute: () => onNavigateTab('campus-map')
      },
      {
        phrase: 'navigate to campus map',
        actionName: 'Opened Campus Digital Twin',
        execute: () => onNavigateTab('campus-map')
      },
      {
        phrase: 'open campus map',
        actionName: 'Opened Campus Digital Twin',
        execute: () => onNavigateTab('campus-map')
      },
      {
        phrase: 'campus map tab',
        actionName: 'Opened Campus Digital Twin',
        execute: () => onNavigateTab('campus-map')
      },
      {
        phrase: 'digital twin',
        actionName: 'Opened Campus Digital Twin',
        execute: () => onNavigateTab('campus-map')
      },

      // Major Tab: Security & Audit Logs
      {
        phrase: 'go to security',
        actionName: 'Opened Security & Audit Logs',
        execute: () => onNavigateTab('security')
      },
      {
        phrase: 'navigate to security',
        actionName: 'Opened Security & Audit Logs',
        execute: () => onNavigateTab('security')
      },
      {
        phrase: 'open security',
        actionName: 'Opened Security & Audit Logs',
        execute: () => onNavigateTab('security')
      },
      {
        phrase: 'security tab',
        actionName: 'Opened Security & Audit Logs',
        execute: () => onNavigateTab('security')
      },
      {
        phrase: 'audit logs',
        actionName: 'Opened Security & Audit Logs',
        execute: () => onNavigateTab('security')
      },

      // Major Tab: Departments
      {
        phrase: 'go to departments',
        actionName: 'Opened Departments & Classes',
        execute: () => onNavigateTab('departments')
      },
      {
        phrase: 'navigate to departments',
        actionName: 'Opened Departments & Classes',
        execute: () => onNavigateTab('departments')
      },
      {
        phrase: 'open departments',
        actionName: 'Opened Departments & Classes',
        execute: () => onNavigateTab('departments')
      },
      {
        phrase: 'departments tab',
        actionName: 'Opened Departments & Classes',
        execute: () => onNavigateTab('departments')
      },

      // Major Tab: Risk Watchlist
      {
        phrase: 'go to risk watchlist',
        actionName: 'Opened High Risk Watchlist',
        execute: () => onNavigateTab('risk-watchlist')
      },
      {
        phrase: 'navigate to risk watchlist',
        actionName: 'Opened High Risk Watchlist',
        execute: () => onNavigateTab('risk-watchlist')
      },
      {
        phrase: 'open risk watchlist',
        actionName: 'Opened High Risk Watchlist',
        execute: () => onNavigateTab('risk-watchlist')
      },
      {
        phrase: 'risk watchlist tab',
        actionName: 'Opened High Risk Watchlist',
        execute: () => onNavigateTab('risk-watchlist')
      },

      // Major Tab: Attendance Orbit
      {
        phrase: 'go to attendance orbit',
        actionName: 'Opened Attendance Orbit',
        execute: () => onNavigateTab('attendance-orbit')
      },
      {
        phrase: 'navigate to attendance orbit',
        actionName: 'Opened Attendance Orbit',
        execute: () => onNavigateTab('attendance-orbit')
      },
      {
        phrase: 'open attendance orbit',
        actionName: 'Opened Attendance Orbit',
        execute: () => onNavigateTab('attendance-orbit')
      },

      // Major Tab: AI Predictor
      {
        phrase: 'go to ai predictor',
        actionName: 'Opened AI Predictor',
        execute: () => onNavigateTab('ai-predict')
      },
      {
        phrase: 'navigate to ai predictor',
        actionName: 'Opened AI Predictor',
        execute: () => onNavigateTab('ai-predict')
      },
      {
        phrase: 'open ai predictor',
        actionName: 'Opened AI Predictor',
        execute: () => onNavigateTab('ai-predict')
      },

      // Major Tab: AI Class/Campus Analytics
      {
        phrase: 'go to ai analytics',
        actionName: 'Opened AI Analytics',
        execute: () => onNavigateTab('ai-analytics')
      },
      {
        phrase: 'navigate to ai analytics',
        actionName: 'Opened AI Analytics',
        execute: () => onNavigateTab('ai-analytics')
      },
      {
        phrase: 'open ai analytics',
        actionName: 'Opened AI Analytics',
        execute: () => onNavigateTab('ai-analytics')
      },

      // Major Tab: Badges & Gamification
      {
        phrase: 'go to badges',
        actionName: 'Opened Badges & Streaks',
        execute: () => onNavigateTab('gamification')
      },
      {
        phrase: 'go to streaks',
        actionName: 'Opened Badges & Streaks',
        execute: () => onNavigateTab('gamification')
      },

      // Major Tab: Mark Attendance
      {
        phrase: 'go to mark attendance',
        actionName: 'Opened Mark Attendance',
        execute: () => onNavigateTab('mark')
      },
      {
        phrase: 'mark attendance tab',
        actionName: 'Opened Mark Attendance',
        execute: () => onNavigateTab('mark')
      },

      // Interactive Modals & Tools
      {
        phrase: 'open qr',
        actionName: 'Launched Dynamic QR Modal',
        execute: () => onOpenModal('qr')
      },
      {
        phrase: 'mark attendance',
        actionName: 'Launched Dynamic QR Modal',
        execute: () => onOpenModal('qr')
      },
      {
        phrase: 'scan qr',
        actionName: 'Launched Dynamic QR Modal',
        execute: () => onOpenModal('qr')
      },
      {
        phrase: 'open geofence',
        actionName: 'Launched GPS Geofence Modal',
        execute: () => onOpenModal('geo')
      },
      {
        phrase: 'gps attendance',
        actionName: 'Launched GPS Geofence Modal',
        execute: () => onOpenModal('geo')
      },
      {
        phrase: 'face recognition',
        actionName: 'Launched Facial Scanner',
        execute: () => onOpenModal('face')
      },
      {
        phrase: 'facial scanner',
        actionName: 'Launched Facial Scanner',
        execute: () => onOpenModal('face')
      },
      {
        phrase: 'open ai',
        actionName: 'Opened AQVINIX AI Assistant',
        execute: () => onOpenModal('ai_chat')
      },
      {
        phrase: 'ask ai',
        actionName: 'Opened AQVINIX AI Assistant',
        execute: () => onOpenModal('ai_chat')
      },
      {
        phrase: 'aqvinix ai',
        actionName: 'Opened AQVINIX AI Assistant',
        execute: () => onOpenModal('ai_chat')
      },
      {
        phrase: 'open settings',
        actionName: 'Opened System Settings',
        execute: () => onOpenModal('settings')
      },
      {
        phrase: 'switch college',
        actionName: 'Opened College Workspaces',
        execute: () => onOpenModal('workspace')
      },
      {
        phrase: 'open search',
        actionName: 'Opened Command Palette',
        execute: () => onOpenModal('command_palette')
      },

      // Theme
      {
        phrase: 'switch theme',
        actionName: 'Toggled Theme',
        execute: () => onToggleTheme()
      },
      {
        phrase: 'dark mode',
        actionName: 'Toggled Theme',
        execute: () => onToggleTheme()
      },

      // Persona Switcher
      {
        phrase: 'switch to teacher',
        actionName: 'Switched to Teacher View',
        execute: () => onSelectRole('teacher')
      },
      {
        phrase: 'teacher view',
        actionName: 'Switched to Teacher View',
        execute: () => onSelectRole('teacher')
      },
      {
        phrase: 'switch to student',
        actionName: 'Switched to Student View',
        execute: () => onSelectRole('student')
      },
      {
        phrase: 'student view',
        actionName: 'Switched to Student View',
        execute: () => onSelectRole('student')
      },
      {
        phrase: 'switch to admin',
        actionName: 'Switched to Admin View',
        execute: () => onSelectRole('admin')
      },
      {
        phrase: 'admin view',
        actionName: 'Switched to Admin View',
        execute: () => onSelectRole('admin')
      },
      {
        phrase: 'switch to parent',
        actionName: 'Switched to Parent View',
        execute: () => onSelectRole('parent')
      }
    ];

    // Find best matching command
    for (const cmd of commands) {
      if (text.includes(cmd.phrase)) {
        matchedActionName = cmd.actionName;
        matchedExecute = cmd.execute;
        break;
      }
    }

    if (matchedExecute) {
      matchedExecute();
      setLastExecutedCommand({
        query: rawText,
        action: matchedActionName,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      });
      setUnrecognizedQuery(null);
      speakFeedback(matchedActionName);
    } else {
      setUnrecognizedQuery(rawText);
      speakFeedback(`Command '${rawText}' not recognized. Try saying 'Open Attendance' or 'Generate Report'.`);
    }
  };

  // Initialize SpeechRecognition listener lifecycle
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      return;
    }

    if (isListening) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            if (res.isFinal) {
              const finalTranscript = res[0].transcript;
              processVoiceCommand(finalTranscript);
            } else {
              setTranscript(res[0].transcript);
            }
          }
        };

        recognition.onerror = (event: any) => {
          console.warn('Voice Recognition Event Error:', event.error);
        };

        recognition.onend = () => {
          // Restart if still in active listening state
          if (isListening && recognitionRef.current) {
            try { recognition.start(); } catch (e) { /* ignore */ }
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
      } catch (e) {
        console.error('Failed to start speech recognition:', e);
      }
    } else {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) { /* ignore */ }
        recognitionRef.current = null;
      }
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) { /* ignore */ }
      }
    };
  }, [isListening]);

  // Global Keyboard shortcut (Ctrl+Shift+V or Alt+V) to toggle voice listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.altKey && e.key.toLowerCase() === 'v') || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'v')) {
        e.preventDefault();
        onToggleListening();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onToggleListening]);

  return (
    <>
      {/* Floating Listening Indicator Banner / Control Bar */}
      {isListening && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-11/12 max-w-xl bg-[#0A0A0B]/95 backdrop-blur-xl border-2 border-amber-400/80 rounded-2xl p-3.5 shadow-2xl shadow-amber-500/20 font-mono text-xs animate-in slide-in-from-top duration-200">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center p-2 rounded-xl bg-amber-400 text-black font-bold">
                <Mic className="w-4 h-4 animate-bounce" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Global Voice Command Active
                  </span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-400/10 text-amber-400 font-bold border border-amber-400/30">
                    LISTENING
                  </span>
                </div>
                <div className="text-[11px] text-zinc-300 italic truncate max-w-xs sm:max-w-md">
                  {transcript ? `"${transcript}"` : 'Say "Open Attendance", "Generate Report", "Open Timetable"...'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowHelpModal(true)}
                className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                title="View Voice Commands Guide"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              <button
                onClick={onToggleListening}
                className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-bold uppercase transition-colors"
              >
                Stop Voice
              </button>
            </div>
          </div>

          {/* Equalizer Visualizer Bars */}
          <div className="flex items-center justify-center gap-1 pt-2.5">
            <span className="w-1.5 h-3 bg-amber-400 rounded-full animate-pulse" />
            <span className="w-1.5 h-5 bg-amber-400 rounded-full animate-bounce delay-75" />
            <span className="w-1.5 h-2 bg-amber-400 rounded-full animate-pulse delay-150" />
            <span className="w-1.5 h-6 bg-amber-400 rounded-full animate-bounce delay-100" />
            <span className="w-1.5 h-3 bg-amber-400 rounded-full animate-pulse" />
          </div>
        </div>
      )}

      {/* Success Action Toast Notification */}
      {lastExecutedCommand && (
        <div className="fixed bottom-6 left-6 z-50 max-w-sm p-4 rounded-2xl bg-[#0A0A0B] border border-emerald-500/40 shadow-2xl font-mono text-xs flex items-start gap-3 animate-in slide-in-from-bottom duration-300">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] text-zinc-500 uppercase font-bold">Voice Command Executed</div>
            <div className="text-white font-bold text-xs truncate">"{lastExecutedCommand.query}"</div>
            <div className="text-emerald-400 text-[11px] font-medium pt-0.5">{lastExecutedCommand.action}</div>
          </div>
          <button
            onClick={() => setLastExecutedCommand(null)}
            className="text-zinc-500 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Unrecognized Command Alert Toast */}
      {unrecognizedQuery && (
        <div className="fixed bottom-6 left-6 z-50 max-w-sm p-4 rounded-2xl bg-[#0A0A0B] border border-amber-500/40 shadow-2xl font-mono text-xs flex items-start gap-3 animate-in slide-in-from-bottom duration-300">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] text-amber-400 uppercase font-bold">Command Unrecognized</div>
            <div className="text-zinc-300 text-xs truncate">"{unrecognizedQuery}"</div>
            <div className="text-zinc-500 text-[10px] pt-1">Try saying 'Open Attendance' or 'Generate Report'</div>
          </div>
          <button
            onClick={() => setUnrecognizedQuery(null)}
            className="text-zinc-500 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Voice Commands Cheat Sheet Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0A0A0B] border border-zinc-800 rounded-3xl max-w-md w-full p-6 space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Mic className="w-4 h-4 text-amber-400" /> Supported Voice Commands
              </div>
              <button
                onClick={() => setShowHelpModal(false)}
                className="p-1 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
              <div className="p-3 rounded-2xl bg-[#020203] border border-zinc-800 space-y-1">
                <div className="text-amber-400 font-bold">Direct Tab Navigation Commands</div>
                <div className="text-zinc-400 text-[11px] space-y-0.5">
                  <div>• "Go to calendar" / "Open calendar"</div>
                  <div>• "Go to timetable" / "Open timetable"</div>
                  <div>• "Go to fees" / "Open fees"</div>
                  <div>• "Go to academics" / "Open academics"</div>
                  <div>• "Go to leaves" / "Open leaves"</div>
                  <div>• "Go to reports" / "Generate report"</div>
                  <div>• "Go to campus map" / "Digital twin"</div>
                  <div>• "Go to security" / "Audit logs"</div>
                  <div>• "Go to departments" / "Departments tab"</div>
                  <div>• "Go to risk watchlist" / "Risk list"</div>
                  <div>• "Go to overview" / "Go home"</div>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#020203] border border-zinc-800 space-y-1">
                <div className="text-emerald-400 font-bold">Interactive Features</div>
                <div className="text-zinc-400 text-[11px] space-y-0.5">
                  <div>• "Open QR" / "Mark Attendance"</div>
                  <div>• "Open Geofence" / "GPS Attendance"</div>
                  <div>• "Facial Scanner" / "Face Recognition"</div>
                  <div>• "Ask AI" / "AQVINIX AI"</div>
                  <div>• "Open Settings" / "Switch Theme"</div>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#020203] border border-zinc-800 space-y-1">
                <div className="text-indigo-400 font-bold">Persona Switch Commands</div>
                <div className="text-zinc-400 text-[11px] space-y-0.5">
                  <div>• "Switch to Teacher" / "Teacher View"</div>
                  <div>• "Switch to Student" / "Student View"</div>
                  <div>• "Switch to Admin" / "Admin View"</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowHelpModal(false)}
              className="w-full py-2.5 rounded-xl bg-amber-400 text-black font-bold uppercase text-xs"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
