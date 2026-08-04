import React, { useState } from 'react';
import {
  Settings,
  Volume2,
  VolumeX,
  Bell,
  Sliders,
  ShieldCheck,
  Moon,
  Sun,
  MapPin,
  X,
  Check,
  Zap,
  Mail,
  AlertTriangle,
  Send,
  CheckCircle2,
  Clock,
  ShieldAlert
} from 'lucide-react';
import { playAlertChime } from '../utils/audioAlerts';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  onToggleSound: (enabled: boolean) => void;
  chimeVolume: number;
  onChangeVolume: (vol: number) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  highUrgencyOnly: boolean;
  onToggleHighUrgencyOnly: (val: boolean) => void;
  lowAttendanceEmailAlerts?: boolean;
  onToggleLowAttendanceEmailAlerts?: (enabled: boolean) => void;
  userEmail?: string;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  soundEnabled,
  onToggleSound,
  chimeVolume,
  onChangeVolume,
  isDark,
  onToggleTheme,
  highUrgencyOnly,
  onToggleHighUrgencyOnly,
  lowAttendanceEmailAlerts: propLowAttendanceEmailAlerts,
  onToggleLowAttendanceEmailAlerts,
  userEmail = 'alex.vance@university.edu'
}) => {
  const [internalEmailAlerts, setInternalEmailAlerts] = useState<boolean>(() => {
    if (propLowAttendanceEmailAlerts !== undefined) return propLowAttendanceEmailAlerts;
    const saved = localStorage.getItem('attendx_low_attendance_email_alerts');
    return saved !== null ? saved === 'true' : true;
  });

  const [alertFrequency, setAlertFrequency] = useState<'instant' | 'weekly'>('instant');
  const [testEmailSent, setTestEmailSent] = useState<boolean>(false);
  const [customEmail, setCustomEmail] = useState<string>(userEmail);

  const emailAlertsEnabled = propLowAttendanceEmailAlerts !== undefined ? propLowAttendanceEmailAlerts : internalEmailAlerts;

  const handleToggleEmailAlerts = (newValue: boolean) => {
    setInternalEmailAlerts(newValue);
    localStorage.setItem('attendx_low_attendance_email_alerts', String(newValue));
    if (onToggleLowAttendanceEmailAlerts) {
      onToggleLowAttendanceEmailAlerts(newValue);
    }
  };

  const handleSendTestEmail = () => {
    setTestEmailSent(true);
    setTimeout(() => setTestEmailSent(false), 3500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0A0A0B] border border-zinc-800 shadow-2xl p-6 text-zinc-100 space-y-6 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-semibold text-white uppercase tracking-widest">
                System Preferences & Notifications
              </h3>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Customize audio chimes, automated email alerts, and theme preferences
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* FEATURE: AUTOMATED LOW ATTENDANCE EMAIL ALERTS */}
        <div className="space-y-3">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest flex items-center justify-between">
            <span>Automated Attendance Email Notifications</span>
            <span className="font-mono text-emerald-400 font-bold flex items-center gap-1">
              <Mail className="w-3 h-3" /> EMAIL DISPATCH
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 space-y-4">
            
            {/* Main Toggle Switch */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl border transition-colors ${
                  emailAlertsEnabled
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                }`}>
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    Low Attendance Warning Email Alerts
                    {emailAlertsEnabled && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[9px] font-mono border border-amber-500/30">
                        Active (&lt;75% Threshold)
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">
                    Automatically dispatch warning emails when subject attendance drops below 75% minimum
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleToggleEmailAlerts(!emailAlertsEnabled)}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 shrink-0 ${
                  emailAlertsEnabled ? 'bg-amber-400' : 'bg-zinc-800'
                }`}
              >
                <div className={`w-5 h-5 rounded-full transition-transform ${
                  emailAlertsEnabled ? 'translate-x-6 bg-black' : 'translate-x-0 bg-zinc-400'
                }`} />
              </button>
            </div>

            {/* Email Alert Configuration Sub-Panel */}
            {emailAlertsEnabled && (
              <div className="space-y-3 pt-3 border-t border-zinc-800/80 font-mono text-xs">
                
                {/* Email Address Field */}
                <div>
                  <label className="block text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-1">
                    Notification Target Email
                  </label>
                  <input
                    type="email"
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="student@university.edu"
                    className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Delivery Schedule Options */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                    Alert Triggering Mode:
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setAlertFrequency('instant')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                        alertFrequency === 'instant'
                          ? 'bg-amber-400 text-black shadow-sm'
                          : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                      }`}
                    >
                      Instant (&lt;75%)
                    </button>
                    <button
                      onClick={() => setAlertFrequency('weekly')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                        alertFrequency === 'weekly'
                          ? 'bg-amber-400 text-black shadow-sm'
                          : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                      }`}
                    >
                      Weekly Summary
                    </button>
                  </div>
                </div>

                {/* Send Test Email Button & Toast Confirmation */}
                <div className="pt-1 flex items-center justify-between">
                  <span className="text-[10px] text-zinc-500">Verify email notification setup:</span>
                  <button
                    onClick={handleSendTestEmail}
                    disabled={testEmailSent}
                    className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-amber-300 font-bold border border-zinc-800 text-[10px] flex items-center gap-1.5 transition-all"
                  >
                    <Send className="w-3 h-3 text-amber-400" />
                    {testEmailSent ? 'Email Dispatched!' : 'Send Test Warning Email'}
                  </button>
                </div>

                {testEmailSent && (
                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[10px] font-mono flex items-center gap-2 animate-in fade-in duration-150">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Sample attendance warning email sent successfully to <strong className="text-white">{customEmail}</strong>.</span>
                  </div>
                )}

              </div>
            )}

          </div>
        </div>

        {/* Audio Alerts Section */}
        <div className="space-y-3">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest flex items-center justify-between">
            <span>Audible Campus Chime Alerts</span>
            <span className="font-mono text-zinc-400">WEB AUDIO SYNTH</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 space-y-4">
            
            {/* Enable/Mute Toggle */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-400">
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Smart Alert Chimes</div>
                  <div className="text-[10px] text-zinc-500">Play tone when critical alerts arrive</div>
                </div>
              </div>

              <button
                onClick={() => {
                  const next = !soundEnabled;
                  onToggleSound(next);
                  if (next) playAlertChime('high', chimeVolume);
                }}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                  soundEnabled ? 'bg-white' : 'bg-zinc-800'
                }`}
              >
                <div className={`w-5 h-5 rounded-full transition-transform ${
                  soundEnabled ? 'translate-x-6 bg-black' : 'translate-x-0 bg-zinc-400'
                }`} />
              </button>
            </div>

            {/* Chime Volume Slider */}
            {soundEnabled && (
              <div className="space-y-2 pt-2 border-t border-zinc-800/60">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-400 text-[11px]">Chime Volume Level</span>
                  <span className="font-mono font-bold text-white">{Math.round(chimeVolume * 100)}%</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0.1}
                    max={1.0}
                    step={0.05}
                    value={chimeVolume}
                    onChange={(e) => onChangeVolume(Number(e.target.value))}
                    className="w-full accent-white bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
                  />
                  <button
                    onClick={() => playAlertChime('high', chimeVolume)}
                    className="px-2.5 py-1 rounded-lg bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800 text-[10px] font-mono shrink-0 flex items-center gap-1"
                  >
                    <Zap className="w-3 h-3 text-amber-400" /> Test
                  </button>
                </div>
              </div>
            )}

            {/* Filter high urgency only */}
            <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60">
              <div>
                <div className="text-xs font-semibold text-white">Urgent Alerts Only</div>
                <div className="text-[10px] text-zinc-500">Only trigger chime for room changes & attendance risks</div>
              </div>

              <button
                onClick={() => onToggleHighUrgencyOnly(!highUrgencyOnly)}
                className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                  highUrgencyOnly ? 'bg-white' : 'bg-zinc-800'
                }`}
              >
                <div className={`w-5 h-5 rounded-full transition-transform ${
                  highUrgencyOnly ? 'translate-x-6 bg-black' : 'translate-x-0 bg-zinc-400'
                }`} />
              </button>
            </div>

          </div>
        </div>

        {/* Theme & Display Section */}
        <div className="space-y-3">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">
            Visual & Display Theme
          </div>

          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200">
                {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
              </div>
              <div>
                <div className="text-xs font-bold text-white">High Contrast Dark Mode</div>
                <div className="text-[10px] text-zinc-500">Futuristic OLED black workspace</div>
              </div>
            </div>

            <button
              onClick={onToggleTheme}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                isDark ? 'bg-white' : 'bg-zinc-800'
              }`}
            >
              <div className={`w-5 h-5 rounded-full transition-transform ${
                isDark ? 'translate-x-6 bg-black' : 'translate-x-0 bg-zinc-400'
              }`} />
            </button>
          </div>
        </div>

        {/* Footer */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight hover:bg-zinc-200 transition-colors shadow-md"
        >
          Save & Apply Preferences
        </button>

      </div>
    </div>
  );
};

