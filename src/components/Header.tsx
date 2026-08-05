import React, { useState, useEffect } from 'react';
import { UserRole, User, CollegeWorkspace } from '../types';
import { DEMO_USERS } from '../mockData';
import { getNotifications, markNotificationsAsRead } from '../storage';
import {
  Shield,
  Bell,
  Moon,
  Sun,
  ChevronDown,
  CheckCircle2,
  AlertTriangle,
  Info,
  Sparkles,
  Settings,
  Building2,
  Globe,
  Mic,
  Calendar,
  Search,
  Command,
  User as UserIcon,
  CreditCard,
  Key,
  HelpCircle,
  LogOut,
  Menu,
  X,
  SlidersHorizontal
} from 'lucide-react';

interface HeaderProps {
  activeUser: User;
  onSelectRole: (role: UserRole) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAiChat: () => void;
  onOpenCommandPalette: () => void;
  onOpenSettings?: () => void;
  onOpenLogin?: () => void;
  activeWorkspace?: CollegeWorkspace;
  onOpenWorkspaceModal?: () => void;
  isListeningVoice?: boolean;
  onToggleVoiceListener?: () => void;
  activeTab: string;
  onNavigateTab: (tabId: string) => void;
  sidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
}

const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'kn', name: 'Kannada', flag: '🇮🇳' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', flag: '🇮🇳' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' }
];

export const Header: React.FC<HeaderProps> = ({
  activeUser,
  onSelectRole,
  isDark,
  onToggleTheme,
  onOpenAiChat,
  onOpenCommandPalette,
  onOpenSettings,
  onOpenLogin,
  activeWorkspace,
  onOpenWorkspaceModal,
  isListeningVoice = false,
  onToggleVoiceListener,
  activeTab,
  onNavigateTab,
  sidebarCollapsed = false,
  onToggleSidebar
}) => {
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(SUPPORTED_LANGUAGES[0]);
  const [notifications, setNotifications] = useState(getNotifications());

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleRoleSelect = (role: UserRole) => {
    onSelectRole(role);
    setShowRoleMenu(false);
  };

  const handleOpenNotifications = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications && unreadCount > 0) {
      markNotificationsAsRead();
      setNotifications(getNotifications());
    }
  };

  const roleBadgeColor = {
    student: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    teacher: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    admin: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    parent: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
  }[activeUser.role];

  return (
    <header className="sticky top-0 z-40 w-full h-[72px] bg-[#0F0F12]/75 backdrop-blur-[18px] border-b border-white/[0.08] shadow-[0_10px_40px_rgba(0,0,0,0.35)] transition-all duration-200">
      <div className="max-w-[1600px] h-full mx-auto px-6 flex items-center justify-between gap-4">
        
        {/* ================= LEFT SECTION (Max Width: 300px) ================= */}
        <div className="flex items-center gap-3 max-w-[300px] w-auto shrink-0">
          
          {/* Hamburger Menu (48x48) */}
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="w-[48px] h-[48px] rounded-[18px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 hover:text-white flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 group shrink-0"
              title="Toggle Sidebar Navigation"
              aria-label="Toggle Sidebar Navigation"
            >
              <Menu className="w-[22px] h-[22px] text-zinc-300 group-hover:text-amber-400 transition-colors" />
            </button>
          )}

          {/* AQ Logo (48px with Golden Pulse Animation) */}
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => onNavigateTab('overview')}
            title="AQENIX.AI Dashboard"
          >
            <div className="relative w-[48px] h-[48px] rounded-[18px] bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-600 p-[1.5px] shadow-[0_0_20px_rgba(245,158,11,0.25)] group-hover:scale-105 transition-transform duration-200 shrink-0">
              {/* Golden Pulse Glow Effect */}
              <div className="absolute inset-0 rounded-[18px] bg-amber-400/30 blur-md animate-pulse -z-10" />
              <div className="w-full h-full bg-[#0F0F12] rounded-[16px] flex items-center justify-center font-black text-amber-400 font-mono text-sm tracking-wider">
                AQ
              </div>
            </div>

            {/* AQENIX.AI Brand & PRO Badge */}
            <div className="hidden sm:flex flex-col justify-center">
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold tracking-tight text-white font-mono group-hover:text-amber-400 transition-colors">
                  AQENIX<span className="text-amber-400">.AI</span>
                </span>
                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-black font-mono shadow-sm shadow-amber-500/20">
                  PRO
                </span>
              </div>
            </div>
          </div>

          {/* College / Organization Switcher Dropdown */}
          {activeWorkspace && onOpenWorkspaceModal && (
            <button
              onClick={onOpenWorkspaceModal}
              className="hidden xl:flex items-center gap-2 px-2.5 py-1.5 rounded-[14px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-amber-400/40 transition-all font-mono text-xs text-left group shrink-0 ml-1"
              title="Switch Organization Workspace"
            >
              <div className="w-5 h-5 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                <Building2 className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="truncate max-w-[110px]">
                <div className="font-bold text-white text-[11px] truncate group-hover:text-amber-400 transition-colors">
                  {activeWorkspace.name}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-500 shrink-0 group-hover:text-amber-400 transition-transform group-hover:translate-y-0.5" />
            </button>
          )}

        </div>

        {/* ================= CENTER SECTION (Search Bar 600-700px, 52px Height, 18px Radius) ================= */}
        <div className="flex-1 flex items-center justify-center px-2 max-w-[720px]">
          <button
            onClick={onOpenCommandPalette}
            className="hidden md:flex items-center justify-between bg-white/[0.04] hover:bg-white/[0.08] focus:bg-white/[0.08] border border-white/[0.08] hover:border-amber-400/40 hover:shadow-[0_0_20px_rgba(245,158,11,0.12)] rounded-[18px] px-5 h-[52px] text-xs text-zinc-400 w-full max-w-[350px] lg:max-w-[500px] xl:max-w-[650px] transition-all duration-200 text-left shadow-inner group cursor-pointer"
            aria-label="Search Commands"
          >
            <span className="flex items-center gap-3.5 truncate">
              <Search className="w-[22px] h-[22px] text-zinc-400 group-hover:text-amber-400 transition-colors shrink-0" />
              <span className="truncate text-zinc-300 font-medium text-sm">
                Search Commands, Students, Analytics...
              </span>
            </span>
            <kbd className="text-[11px] text-zinc-300 bg-white/[0.06] px-2.5 py-1 rounded-xl border border-white/[0.1] font-mono font-bold flex items-center gap-1 shrink-0 group-hover:border-amber-400/40 group-hover:text-amber-400 transition-all">
              <Command className="w-3.5 h-3.5" /> K
            </kbd>
          </button>
        </div>

        {/* ================= RIGHT SECTION (Language, Alerts, Settings, Theme, Profile Card) ================= */}
        <div className="flex items-center gap-4 shrink-0">
          
          {/* Mobile Search Trigger Icon */}
          <button
            onClick={onOpenCommandPalette}
            className="md:hidden w-[48px] h-[48px] rounded-[18px] bg-white/[0.04] border border-white/[0.08] text-zinc-300 flex items-center justify-center"
            aria-label="Search"
          >
            <Search className="w-[22px] h-[22px] text-zinc-300" />
          </button>

          {/* Quick AI Action Button (48x48) */}
          <div className="relative group hidden sm:block">
            <button
              onClick={onOpenAiChat}
              className="w-[48px] h-[48px] rounded-[18px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-amber-400/40 text-amber-400 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 active:scale-95 shadow-sm"
              aria-label="AQENIX AI Assistant"
            >
              <Sparkles className="w-[22px] h-[22px] text-amber-400 group-hover:rotate-12 transition-transform duration-200" />
            </button>
            <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-xl bg-[#0F0F12] text-[10px] font-mono text-zinc-200 font-bold opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap border border-white/10 z-50 shadow-xl">
              AI Assistant
            </div>
          </div>

          {/* Voice Command Button (48x48) */}
          {onToggleVoiceListener && (
            <div className="relative group hidden lg:block">
              <button
                onClick={onToggleVoiceListener}
                className={`w-[48px] h-[48px] rounded-[18px] flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 active:scale-95 border ${
                  isListeningVoice
                    ? 'bg-amber-400 text-black border-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)] animate-pulse'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] text-amber-400'
                }`}
                aria-label="Voice Navigation"
              >
                <Mic className={`w-[22px] h-[22px] ${isListeningVoice ? 'text-black animate-bounce' : 'text-amber-400'}`} />
              </button>
              <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-xl bg-[#0F0F12] text-[10px] font-mono text-zinc-200 font-bold opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap border border-white/10 z-50 shadow-xl">
                Voice Commands
              </div>
            </div>
          )}

          {/* Language Selector (48x48) */}
          <div className="relative hidden sm:block">
            <div className="group relative">
              <button
                onClick={() => setShowLanguageMenu(!showLanguageMenu)}
                className="w-[48px] h-[48px] rounded-[18px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
                aria-label="Language Selector"
              >
                <Globe className="w-[22px] h-[22px] text-amber-400" />
              </button>
              <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-xl bg-[#0F0F12] text-[10px] font-mono text-zinc-200 font-bold opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap border border-white/10 z-50 shadow-xl">
                Language
              </div>
            </div>

            {showLanguageMenu && (
              <div className="absolute right-0 mt-2 w-48 rounded-[18px] bg-[#0F0F12] border border-white/10 shadow-2xl z-50 py-1.5 overflow-hidden font-mono text-xs animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-3.5 py-2 text-[10px] font-bold text-zinc-500 uppercase border-b border-white/[0.08] tracking-wider">
                  Select Language
                </div>
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setSelectedLanguage(lang);
                      setShowLanguageMenu(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between hover:bg-white/[0.08] transition-colors ${
                      selectedLanguage.code === lang.code ? 'text-amber-400 font-bold bg-white/[0.06]' : 'text-zinc-300'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                    </span>
                    {selectedLanguage.code === lang.code && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notifications Bell (48x48) */}
          <div className="relative">
            <div className="group relative">
              <button
                onClick={handleOpenNotifications}
                className="w-[48px] h-[48px] rounded-[18px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 active:scale-95 relative"
                aria-label="Notifications"
              >
                <Bell className="w-[22px] h-[22px] text-zinc-300 group-hover:text-amber-400 transition-colors" />
                {unreadCount > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-[#0F0F12] animate-pulse" />
                )}
              </button>
              <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-xl bg-[#0F0F12] text-[10px] font-mono text-zinc-200 font-bold opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap border border-white/10 z-50 shadow-xl">
                Notifications
              </div>
            </div>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-[18px] bg-[#0F0F12] border border-white/10 shadow-2xl z-50 p-3.5 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex items-center justify-between px-2 py-2 border-b border-white/[0.08]">
                  <span className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <Bell className="w-4 h-4 text-amber-400" /> System Alerts
                  </span>
                  <span className="text-[10px] text-amber-400 font-mono font-bold px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30">
                    {notifications.length} Active
                  </span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-white/[0.06] my-1 font-sans">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-3 hover:bg-white/[0.04] transition-colors flex gap-3">
                      {n.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
                      {n.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
                      {n.type === 'info' && <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-xs font-semibold text-zinc-200 truncate">{n.title}</h4>
                          <span className="text-[10px] text-zinc-500 font-mono shrink-0">{n.date}</span>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">{n.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* System Settings (48x48) */}
          {onOpenSettings && (
            <div className="relative group hidden sm:block">
              <button
                onClick={onOpenSettings}
                className="w-[48px] h-[48px] rounded-[18px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 hover:text-white flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
                aria-label="System Settings"
              >
                <Settings className="w-[22px] h-[22px] text-zinc-300 group-hover:text-amber-400 transition-colors" />
              </button>
              <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-xl bg-[#0F0F12] text-[10px] font-mono text-zinc-200 font-bold opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap border border-white/10 z-50 shadow-xl">
                Settings
              </div>
            </div>
          )}

          {/* Theme Toggle (48x48) */}
          <div className="relative group">
            <button
              onClick={onToggleTheme}
              className="w-[48px] h-[48px] rounded-[18px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-300 flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
              aria-label="Toggle Theme"
            >
              {isDark ? <Sun className="w-[22px] h-[22px] text-amber-300" /> : <Moon className="w-[22px] h-[22px] text-indigo-300" />}
            </button>
            <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-xl bg-[#0F0F12] text-[10px] font-mono text-zinc-200 font-bold opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-nowrap border border-white/10 z-50 shadow-xl">
              Theme Mode
            </div>
          </div>

          {/* Subtle Vertical Divider */}
          <div className="h-6 w-[1px] bg-white/10 my-auto hidden sm:block" />

          {/* User Profile Card (Height: 56px, Rounded: 18px, Width ~220px) */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="h-[56px] w-[56px] sm:w-[220px] rounded-[18px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/20 px-2.5 flex items-center justify-center sm:justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg cursor-pointer group shrink-0"
              aria-label="User Profile Menu"
            >
              <div className="flex items-center gap-3 min-w-0">
                
                {/* Avatar (40px) with Online Status Indicator */}
                <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-white/20 shrink-0 group-hover:border-amber-400/50 transition-colors">
                  <img src={activeUser.avatar} alt={activeUser.name} className="w-full h-full object-cover" />
                  <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0F0F12]" />
                </div>

                {/* Name & Role Badge */}
                <div className="text-left hidden sm:block truncate min-w-0">
                  <div className="text-xs font-bold text-white truncate group-hover:text-amber-300 transition-colors">
                    {activeUser.name}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.2 rounded border ${roleBadgeColor}`}>
                      {activeUser.role}
                    </span>
                  </div>
                </div>

              </div>

              <ChevronDown className={`hidden sm:block w-4 h-4 text-zinc-400 shrink-0 group-hover:text-white transition-transform duration-200 ${showRoleMenu ? 'rotate-180 text-amber-400' : ''}`} />
            </button>

            {/* Profile Dropdown Menu (PRD Complete Items: Profile, Settings, Workspace, Billing, API Keys, Help Center, Role Switcher, Logout) */}
            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-72 rounded-[18px] bg-[#0F0F12] border border-white/10 shadow-2xl z-50 py-2 overflow-hidden font-sans animate-in fade-in slide-in-from-top-2 duration-200">
                
                {/* User Header Summary */}
                <div className="px-4 py-3 border-b border-white/[0.08] bg-white/[0.02]">
                  <div className="text-xs font-bold text-white truncate">{activeUser.name}</div>
                  <div className="text-[10px] text-zinc-400 font-mono truncate mt-0.5">{activeUser.email}</div>
                  <div className="mt-2 flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Active Enterprise Session
                  </div>
                </div>

                {/* Main Navigation Actions */}
                <div className="p-1.5 space-y-0.5 border-b border-white/[0.08]">
                  <button 
                    onClick={() => { onNavigateTab('overview'); setShowRoleMenu(false); }}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs text-zinc-300 hover:text-white hover:bg-white/[0.06] flex items-center gap-2.5 transition-colors font-medium"
                  >
                    <UserIcon className="w-4 h-4 text-zinc-400" />
                    <span>View Profile</span>
                  </button>

                  {onOpenSettings && (
                    <button 
                      onClick={() => { onOpenSettings(); setShowRoleMenu(false); }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs text-zinc-300 hover:text-white hover:bg-white/[0.06] flex items-center gap-2.5 transition-colors font-medium"
                    >
                      <Settings className="w-4 h-4 text-zinc-400" />
                      <span>Account Settings</span>
                    </button>
                  )}

                  {onOpenWorkspaceModal && (
                    <button 
                      onClick={() => { onOpenWorkspaceModal(); setShowRoleMenu(false); }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs text-zinc-300 hover:text-white hover:bg-white/[0.06] flex items-center gap-2.5 transition-colors font-medium"
                    >
                      <Building2 className="w-4 h-4 text-zinc-400" />
                      <span>Switch Workspace</span>
                    </button>
                  )}

                  <button 
                    onClick={() => { onNavigateTab('fees'); setShowRoleMenu(false); }}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs text-zinc-300 hover:text-white hover:bg-white/[0.06] flex items-center gap-2.5 transition-colors font-medium"
                  >
                    <CreditCard className="w-4 h-4 text-zinc-400" />
                    <span>Billing & Fees</span>
                  </button>

                  <button 
                    onClick={() => { onNavigateTab('security'); setShowRoleMenu(false); }}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs text-zinc-300 hover:text-white hover:bg-white/[0.06] flex items-center gap-2.5 transition-colors font-medium"
                  >
                    <Key className="w-4 h-4 text-zinc-400" />
                    <span>API Keys & Security</span>
                  </button>

                  <button 
                    onClick={() => { onOpenAiChat(); setShowRoleMenu(false); }}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs text-zinc-300 hover:text-white hover:bg-white/[0.06] flex items-center gap-2.5 transition-colors font-medium"
                  >
                    <HelpCircle className="w-4 h-4 text-zinc-400" />
                    <span>Help Center & AI Support</span>
                  </button>
                </div>

                {/* Persona Switcher Sub-section */}
                <div className="px-3.5 py-2 text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wider">
                  Switch Role / Persona
                </div>

                {['student', 'teacher', 'admin', 'parent'].map((role) => {
                  const demoUser = DEMO_USERS.find(u => u.role === role);
                  const isCurrent = activeUser.role === role;
                  return (
                    <button
                      key={role}
                      onClick={() => handleRoleSelect(role as UserRole)}
                      className={`w-full text-left px-3.5 py-2 flex items-center justify-between text-xs hover:bg-white/[0.06] transition-colors ${
                        isCurrent ? 'bg-white/[0.08] text-white font-semibold' : 'text-zinc-400'
                      }`}
                    >
                      <div>
                        <div className="capitalize font-bold text-zinc-200">{role} Persona</div>
                        <div className="text-[10px] text-zinc-500 font-mono">{demoUser?.name}</div>
                      </div>
                      {isCurrent && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}

                {/* Logout / AI Auth Portal */}
                {onOpenLogin && (
                  <div className="p-2 border-t border-white/[0.08] mt-1">
                    <button
                      onClick={() => {
                        setShowRoleMenu(false);
                        onOpenLogin();
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500/20 via-amber-400/10 to-indigo-500/20 hover:from-amber-500/30 hover:to-indigo-500/30 border border-amber-500/30 text-amber-300 text-xs font-bold font-mono flex items-center justify-center gap-2 transition-all shadow-sm"
                    >
                      <LogOut className="w-4 h-4 text-amber-400" /> Logout / Switch Account
                    </button>
                  </div>
                )}

              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};


