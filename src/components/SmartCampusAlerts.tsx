import React, { useState, useEffect } from 'react';
import {
  Bell,
  X,
  Clock,
  MapPin,
  AlertTriangle,
  Calendar,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Volume2,
  VolumeX,
  Zap
} from 'lucide-react';
import { playAlertChime } from '../utils/audioAlerts';

export interface ToastAlert {
  id: string;
  type: 'event' | 'room_change' | 'urgent_attendance' | 'ai_risk';
  title: string;
  message: string;
  time: string;
  actionText?: string;
  actionTab?: string;
  actionModal?: 'qr' | 'geo' | 'face';
  urgency: 'high' | 'medium' | 'info';
}

interface SmartCampusAlertsProps {
  onNavigateTab: (tab: string) => void;
  onOpenModal: (modal: 'qr' | 'geo' | 'face') => void;
  soundEnabled?: boolean;
  onToggleSound?: (enabled: boolean) => void;
  chimeVolume?: number;
  highUrgencyOnly?: boolean;
}

const STORAGE_KEY = 'smart_campus_acknowledged_alerts';

function getAcknowledgedAlerts(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function recordAcknowledgedAlert(identifier: string) {
  try {
    const list = getAcknowledgedAlerts();
    if (!list.includes(identifier)) {
      list.push(identifier);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
  } catch (e) {
    console.warn('Failed to save acknowledged alert to localStorage', e);
  }
}

export const SmartCampusAlerts: React.FC<SmartCampusAlertsProps> = ({
  onNavigateTab,
  onOpenModal,
  soundEnabled = true,
  onToggleSound,
  chimeVolume = 0.5,
  highUrgencyOnly = false
}) => {
  const initialAlert: ToastAlert = {
    id: 'alert-1',
    type: 'urgent_attendance',
    title: 'Class Starting in 5 Mins',
    message: 'CS303 Machine Learning check-in is now active. Verify GPS or QR code.',
    time: 'Just now',
    actionText: 'Check-in Now',
    actionModal: 'qr',
    urgency: 'high'
  };

  const [toasts, setToasts] = useState<ToastAlert[]>(() => {
    const ack = getAcknowledgedAlerts();
    if (ack.includes(initialAlert.id) || ack.includes(initialAlert.title)) {
      return [];
    }
    return [initialAlert];
  });

  // Play chime on incoming notification
  const triggerChime = (urgency: 'high' | 'medium' | 'info') => {
    if (!soundEnabled) return;
    if (highUrgencyOnly && urgency !== 'high') return;
    playAlertChime(urgency, chimeVolume);
  };

  // Simulated real-time incoming alerts feed
  useEffect(() => {
    const alertPool: ToastAlert[] = [
      {
        id: 'alert-room',
        type: 'room_change',
        title: 'Room Change Notification',
        message: 'CS302 Computer Networks has been relocated from Lab 2 to Main Auditorium 1.',
        time: 'Just now',
        actionText: 'View Campus Map',
        actionTab: 'campus-map',
        urgency: 'high'
      },
      {
        id: 'alert-event',
        type: 'event',
        title: 'Upcoming Guest Workshop',
        message: 'Quantum Computing Seminar by Dr. Alan Vance starting at 2:00 PM in Seminar Hall.',
        time: 'In 15 mins',
        actionText: 'View Timetable',
        actionTab: 'timetable',
        urgency: 'info'
      },
      {
        id: 'alert-risk',
        type: 'ai_risk',
        title: 'AI Attendance Risk Warning',
        message: 'Your Operating Systems attendance is at 76%. Missing 1 more class will trigger a threshold alert.',
        time: '2 mins ago',
        actionText: 'View AI Predictor',
        actionTab: 'ai-predict',
        urgency: 'medium'
      },
      {
        id: 'alert-badge',
        type: 'event',
        title: 'Streak Milestone Reached! 🔥',
        message: 'You unlocked the 14-Day Perfect Attendance Badge! +150 points added to your profile.',
        time: 'Just now',
        actionText: 'View Badges',
        actionTab: 'gamification',
        urgency: 'info'
      }
    ];

    let index = 0;
    const interval = setInterval(() => {
      const candidate = alertPool[index % alertPool.length];
      const ack = getAcknowledgedAlerts();

      // Skip if acknowledged in localStorage
      if (ack.includes(candidate.id) || ack.includes(candidate.title)) {
        index++;
        return;
      }

      const nextAlert = {
        ...candidate,
        id: `alert-dyn-${Date.now()}`
      };
      
      setToasts(prev => {
        const exists = prev.some(t => t.title === nextAlert.title || t.id === nextAlert.id);
        if (exists) return prev;
        triggerChime(nextAlert.urgency);
        return [nextAlert, ...prev].slice(0, 3);
      });

      index++;
    }, 22000); // Trigger a new notification every 22 seconds

    return () => clearInterval(interval);
  }, [soundEnabled, chimeVolume, highUrgencyOnly]);

  const handleDismiss = (id: string, title?: string) => {
    recordAcknowledgedAlert(id);
    if (title) recordAcknowledgedAlert(title);
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleTriggerManualAlert = () => {
    const manualAlerts: ToastAlert[] = [
      {
        id: `manual-${Date.now()}`,
        type: 'room_change',
        title: 'Emergency Schedule Swap',
        message: 'Prof. Jenkins shifted Lab 201 to Lab 205 due to projector maintenance.',
        time: 'Just now',
        actionText: 'Open Timetable',
        actionTab: 'timetable',
        urgency: 'high'
      },
      {
        id: `manual-2-${Date.now()}`,
        type: 'urgent_attendance',
        title: 'GPS Geofence Verified',
        message: 'You are inside Engineering Block A radius. Verify presence now.',
        time: 'Just now',
        actionText: 'GPS Check-in',
        actionModal: 'geo',
        urgency: 'high'
      }
    ];
    const picked = manualAlerts[Math.floor(Math.random() * manualAlerts.length)];
    triggerChime(picked.urgency);
    setToasts(prev => [picked, ...prev].slice(0, 3));
  };

  if (toasts.length === 0) {
    return (
      <div className="fixed bottom-5 right-5 z-40">
        <button
          onClick={handleTriggerManualAlert}
          title="Simulate Campus Alert"
          className="p-3 rounded-full bg-[#0A0A0B] border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 shadow-xl transition-all flex items-center gap-2 text-xs font-mono group"
        >
          <Bell className="w-4 h-4 group-hover:animate-bounce" />
          <span className="hidden sm:inline">Simulate Smart Alert</span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full space-y-3 pointer-events-none">
      
      {/* Toast Header bar control */}
      <div className="flex items-center justify-end gap-2 pointer-events-auto pr-1">
        <button
          onClick={() => onToggleSound?.(!soundEnabled)}
          title={soundEnabled ? 'Mute alert chimes' : 'Enable alert chimes'}
          className="p-1.5 rounded-lg bg-[#0A0A0B] border border-zinc-800 text-zinc-500 hover:text-white transition-colors"
        >
          {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-zinc-300" /> : <VolumeX className="w-3.5 h-3.5 text-zinc-600" />}
        </button>
        <button
          onClick={handleTriggerManualAlert}
          className="px-2.5 py-1 rounded-lg bg-[#0A0A0B] border border-zinc-800 text-zinc-400 hover:text-white text-[10px] font-mono font-semibold transition-colors flex items-center gap-1"
        >
          <Zap className="w-3 h-3 text-amber-400" /> Test Alert
        </button>
      </div>

      {/* Toasts List */}
      {toasts.map((toast) => {
        const isUrgent = toast.urgency === 'high';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-3xl border shadow-2xl backdrop-blur-md transition-all duration-300 animate-in slide-in-from-bottom-5 relative overflow-hidden ${
              isUrgent
                ? 'bg-[#0A0A0B]/95 border-amber-500/80 ring-1 ring-amber-500/30 shadow-[0_0_25px_rgba(245,158,11,0.25)]'
                : 'bg-[#0A0A0B]/95 border-zinc-800 shadow-black/80'
            }`}
          >
            {/* Subtle top glowing bar for urgent alerts */}
            {isUrgent && (
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-500/0 via-amber-400 to-amber-500/0 animate-pulse" />
            )}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                {toast.type === 'urgent_attendance' && <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30"><Clock className="w-4 h-4" /></span>}
                {toast.type === 'room_change' && <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/30"><MapPin className="w-4 h-4" /></span>}
                {toast.type === 'ai_risk' && <span className="p-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/30"><AlertTriangle className="w-4 h-4" /></span>}
                {toast.type === 'event' && <span className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/30"><Calendar className="w-4 h-4" /></span>}

                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    {toast.title}
                    {isUrgent && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>}
                  </h4>
                  <span className="text-[10px] text-zinc-500 font-mono">{toast.time}</span>
                </div>
              </div>

              <button
                onClick={() => handleDismiss(toast.id, toast.title)}
                className="text-zinc-500 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-300 mt-2.5 leading-relaxed font-sans">
              {toast.message}
            </p>

            {/* Toast Actions */}
            {toast.actionText && (
              <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between">
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">
                  SMART CAMPUS REALTIME
                </span>
                <button
                  onClick={() => {
                    if (toast.actionModal) {
                      onOpenModal(toast.actionModal);
                    } else if (toast.actionTab) {
                      onNavigateTab(toast.actionTab);
                    }
                    handleDismiss(toast.id, toast.title);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white text-black text-[11px] font-bold uppercase tracking-tight hover:bg-zinc-200 transition-colors flex items-center gap-1 shadow-sm"
                >
                  {toast.actionText}
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        );
      })}

    </div>
  );
};
