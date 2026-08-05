import React, { useState } from 'react';
import { User, UserRole, CollegeWorkspace } from '../types';
import { DEMO_USERS } from '../mockData';
import {
  User as UserIcon,
  Shield,
  Settings,
  Building2,
  CreditCard,
  Key,
  HelpCircle,
  LogOut,
  ChevronDown,
  CheckCircle2,
  Sparkles,
  QrCode,
  MapPin,
  Scan,
  Bell,
  TrendingUp,
  BrainCircuit,
  Calendar,
  AlertTriangle,
  Info
} from 'lucide-react';

interface RightSidebarProps {
  user: User;
  onSelectRole: (role: UserRole) => void;
  onOpenSettings?: () => void;
  onOpenWorkspaceModal?: () => void;
  onOpenLogin?: () => void;
  onNavigateTab: (tab: string) => void;
  activeWorkspace?: CollegeWorkspace;
  onOpenQrModal?: () => void;
  onOpenGeofenceModal?: () => void;
  onOpenFaceModal?: () => void;
  onOpenAiPredictModal?: () => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  user,
  onSelectRole,
  onOpenSettings,
  onOpenWorkspaceModal,
  onOpenLogin,
  onNavigateTab,
  activeWorkspace,
  onOpenQrModal,
  onOpenGeofenceModal,
  onOpenFaceModal,
  onOpenAiPredictModal
}) => {
  const [showPersonaMenu, setShowPersonaMenu] = useState(false);

  const roleBadgeColor = {
    student: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    teacher: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    admin: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    parent: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
  }[user.role];

  return (
    <aside className="w-full xl:w-[340px] shrink-0 space-y-6 overflow-y-auto max-h-[calc(100vh-110px)] sticky top-[88px] pr-1 pb-8">
      
      {/* ================= 1. USER PROFILE CARD (Max Width 100%, Radius 20px) ================= */}
      <div className="rounded-[20px] bg-[#0F1117] border border-white/[0.08] shadow-[0_10px_30px_rgba(0,0,0,0.35)] p-5 space-y-4 relative overflow-hidden group hover:border-white/20 transition-all duration-200">
        
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl -z-10 pointer-events-none" />

        {/* Profile Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Avatar with Online Status */}
            <div className="relative w-12 h-12 rounded-[16px] overflow-hidden border border-white/20 shrink-0 shadow-md">
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              <span className="absolute bottom-1 right-1 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-[#0F1117] animate-pulse" />
            </div>

            {/* Name & Role */}
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-white truncate group-hover:text-amber-400 transition-colors">
                {user.name}
              </h3>
              <p className="text-[11px] text-zinc-400 font-mono truncate mt-0.5">{user.email}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${roleBadgeColor}`}>
                  {user.role}
                </span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Organization / Workspace Badge */}
        {activeWorkspace && (
          <div className="p-2.5 rounded-[14px] bg-white/[0.03] border border-white/[0.06] flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2 min-w-0">
              <Building2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-zinc-300 font-medium truncate">{activeWorkspace.name}</span>
            </div>
            {onOpenWorkspaceModal && (
              <button
                onClick={onOpenWorkspaceModal}
                className="text-[10px] text-amber-400 font-bold hover:underline shrink-0"
              >
                Switch
              </button>
            )}
          </div>
        )}

        {/* Quick Action Navigation Buttons inside Profile Card */}
        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/[0.08]">
          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="px-3 py-2 rounded-[12px] bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white border border-white/[0.06] text-xs font-medium flex items-center justify-center gap-2 transition-all"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              <span>Settings</span>
            </button>
          )}

          <button
            onClick={() => onNavigateTab('fees')}
            className="px-3 py-2 rounded-[12px] bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white border border-white/[0.06] text-xs font-medium flex items-center justify-center gap-2 transition-all"
          >
            <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
            <span>Billing</span>
          </button>

          <button
            onClick={() => onNavigateTab('security')}
            className="px-3 py-2 rounded-[12px] bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white border border-white/[0.06] text-xs font-medium flex items-center justify-center gap-2 transition-all"
          >
            <Key className="w-3.5 h-3.5 text-indigo-400" />
            <span>API Keys</span>
          </button>

          {onOpenLogin && (
            <button
              onClick={onOpenLogin}
              className="px-3 py-2 rounded-[12px] bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white border border-white/[0.06] text-xs font-medium flex items-center justify-center gap-2 transition-all"
            >
              <LogOut className="w-3.5 h-3.5 text-red-400" />
              <span>Logout</span>
            </button>
          )}
        </div>

        {/* Role Persona Quick Toggle Button */}
        <div className="pt-2">
          <button
            onClick={() => setShowPersonaMenu(!showPersonaMenu)}
            className="w-full py-2 px-3 rounded-[12px] bg-amber-400/10 hover:bg-amber-400/20 text-amber-400 border border-amber-400/30 text-xs font-bold font-mono flex items-center justify-between transition-all"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" /> Switch Demo Role
            </span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showPersonaMenu ? 'rotate-180' : ''}`} />
          </button>

          {showPersonaMenu && (
            <div className="mt-2 space-y-1 bg-[#0A0A0B] p-2 rounded-[14px] border border-white/10 font-mono">
              {['student', 'teacher', 'admin', 'parent'].map((r) => {
                const demoU = DEMO_USERS.find(u => u.role === r);
                const isCurrent = user.role === r;
                return (
                  <button
                    key={r}
                    onClick={() => {
                      onSelectRole(r as UserRole);
                      setShowPersonaMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] flex items-center justify-between transition-colors ${
                      isCurrent ? 'bg-amber-400/20 text-amber-300 font-bold' : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    <span className="capitalize">{r} ({demoU?.name.split(' ')[0]})</span>
                    {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* ================= 2. QUICK VERIFICATION LAUNCHER ================= */}
      <div className="rounded-[20px] bg-[#0F1117] border border-white/[0.08] shadow-[0_10px_30px_rgba(0,0,0,0.35)] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-amber-400" /> Verification Station
          </h4>
          <span className="text-[10px] text-emerald-400 font-mono font-bold">NODE ONLINE</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {onOpenQrModal && (
            <button
              onClick={onOpenQrModal}
              className="p-3 rounded-[14px] bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-center transition-all group"
              title="QR Scan Verification"
            >
              <QrCode className="w-5 h-5 text-amber-400 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold text-zinc-300 group-hover:text-white block font-mono">QR</span>
            </button>
          )}

          {onOpenGeofenceModal && (
            <button
              onClick={onOpenGeofenceModal}
              className="p-3 rounded-[14px] bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-center transition-all group"
              title="GPS Geofence Check"
            >
              <MapPin className="w-5 h-5 text-sky-400 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold text-zinc-300 group-hover:text-white block font-mono">GPS</span>
            </button>
          )}

          {onOpenFaceModal && (
            <button
              onClick={onOpenFaceModal}
              className="p-3 rounded-[14px] bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-center transition-all group"
              title="3D Face Recognition"
            >
              <Scan className="w-5 h-5 text-indigo-400 mx-auto mb-1 group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-bold text-zinc-300 group-hover:text-white block font-mono">Face</span>
            </button>
          )}
        </div>

        {onOpenAiPredictModal && (
          <button
            onClick={onOpenAiPredictModal}
            className="w-full py-2.5 px-3 rounded-[14px] bg-gradient-to-r from-amber-500/20 to-amber-600/10 hover:from-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-bold font-mono flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Run AI Attendance Forecast</span>
          </button>
        )}
      </div>

      {/* ================= 3. SYSTEM ALERTS SUMMARY FEED ================= */}
      <div className="rounded-[20px] bg-[#0F1117] border border-white/[0.08] shadow-[0_10px_30px_rgba(0,0,0,0.35)] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-2">
            <Bell className="w-4 h-4 text-emerald-400" /> Live Campus Alerts
          </h4>
          <span className="text-[10px] text-zinc-500 font-mono">Real-time</span>
        </div>

        <div className="space-y-2.5">
          <div className="p-3 rounded-[14px] bg-white/[0.02] border border-white/[0.06] flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-zinc-200">Session Verified</div>
              <div className="text-[11px] text-zinc-400 mt-0.5">CS301 Advanced AI Algorithms • 100% Valid</div>
            </div>
          </div>

          <div className="p-3 rounded-[14px] bg-white/[0.02] border border-white/[0.06] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-zinc-200">Term Exam Eligibility</div>
              <div className="text-[11px] text-zinc-400 mt-0.5">Maintain &gt;75% attendance for finals hall ticket</div>
            </div>
          </div>
        </div>
      </div>

    </aside>
  );
};
