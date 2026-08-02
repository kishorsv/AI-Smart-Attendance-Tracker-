import React, { useState, useEffect } from 'react';
import {
  Search,
  Command,
  LayoutDashboard,
  QrCode,
  BrainCircuit,
  Trophy,
  Clock,
  CalendarDays,
  FileCheck,
  FileSpreadsheet,
  Building2,
  ShieldCheck,
  MapPin,
  Sparkles,
  X,
  ArrowRight
} from 'lucide-react';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTab: (tabId: string) => void;
  onTriggerAction: (actionType: 'qr' | 'geo' | 'face' | 'ai') => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onSelectTab,
  onTriggerAction
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const commandItems = [
    { id: 'overview', label: 'Go to Main Dashboard', category: 'Navigation', icon: LayoutDashboard },
    { id: 'mark', label: 'Student Check-in Station', category: 'Navigation', icon: QrCode },
    { id: 'campus-map', label: 'AI Campus Digital Twin & Live Map', category: 'Navigation', icon: Building2 },
    { id: 'attendance-orbit', label: 'Attendance Orbit & Time Machine', category: 'Navigation', icon: Clock },
    { id: 'ai-predict', label: 'AI Risk Predictor & Forecast', category: 'Navigation', icon: BrainCircuit },
    { id: 'gamification', label: 'Badges, Streaks & Leaderboard', category: 'Navigation', icon: Trophy },
    { id: 'timetable', label: 'Smart Timetable & Exam Schedule', category: 'Navigation', icon: CalendarDays },
    { id: 'security', label: 'Enterprise Security & Audit Trail', category: 'Navigation', icon: ShieldCheck },
    { id: 'reports', label: 'Master Attendance Exporter', category: 'Navigation', icon: FileSpreadsheet },
    
    // Quick Actions
    { id: 'action-qr', label: 'Quick Launch QR Session', category: 'Action', icon: QrCode, action: 'qr' },
    { id: 'action-geo', label: 'Verify GPS Geofence Location', category: 'Action', icon: MapPin, action: 'geo' },
    { id: 'action-ai', label: 'Ask Attendance AI Assistant', category: 'Action', icon: Sparkles, action: 'ai' }
  ];

  const filtered = commandItems.filter(item =>
    item.label.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl rounded-3xl bg-[#0A0A0B] border border-zinc-800 shadow-2xl overflow-hidden text-zinc-100 flex flex-col">
        
        {/* Search Input Bar */}
        <div className="p-4 border-b border-zinc-800/80 flex items-center gap-3 bg-[#020203]">
          <Search className="w-5 h-5 text-zinc-500 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Type a command, jump to page, or search students (Ctrl+K)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none font-mono"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="p-2 max-h-96 overflow-y-auto space-y-1">
          {filtered.length > 0 ? (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.action) {
                      onTriggerAction(item.action as any);
                    } else {
                      onSelectTab(item.id);
                    }
                    onClose();
                  }}
                  className="w-full px-4 py-3 rounded-2xl hover:bg-zinc-900 border border-transparent hover:border-zinc-800 flex items-center justify-between transition-all group text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-[#020203] border border-zinc-800 text-zinc-400 group-hover:text-white transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white group-hover:text-zinc-100">{item.label}</div>
                      <div className="text-[10px] text-zinc-500 font-mono">{item.category}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-white transition-colors" />
                </button>
              );
            })
          ) : (
            <div className="py-8 text-center text-xs text-zinc-500 font-mono">
              No matching commands or navigation routes found.
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-[#020203] border-t border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-500 font-mono">
          <div className="flex items-center gap-2">
            <Command className="w-3.5 h-3.5 text-zinc-400" />
            <span>Navigation Command Center</span>
          </div>
          <span>Press ESC to close</span>
        </div>

      </div>
    </div>
  );
};
