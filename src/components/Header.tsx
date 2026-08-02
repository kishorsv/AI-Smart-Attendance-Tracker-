import React, { useState, useEffect } from 'react';
import { UserRole, User, CollegeWorkspace } from '../types';
import { DEMO_USERS } from '../mockData';
import { getNotifications, markNotificationsAsRead } from '../storage';
import {
  Shield,
  Bell,
  Moon,
  Sun,
  UserCheck,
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
  BookOpen,
  GraduationCap,
  Users,
  Briefcase,
  FileText,
  BarChart3,
  CreditCard,
  Clock,
  LayoutDashboard,
  Trophy,
  BrainCircuit,
  QrCode,
  ShieldCheck,
  ChevronRight,
  Menu,
  X,
  MessageSquare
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
  const [showCategoryMenu, setShowCategoryMenu] = useState<string | null>(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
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
    admin: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    parent: 'bg-amber-500/10 text-amber-400 border-amber-500/20'
  }[activeUser.role];

  // Breadcrumb Title Generation
  const getBreadcrumbTitle = (tab: string) => {
    const titles: Record<string, string> = {
      overview: 'Institutional Dashboard',
      calendar: 'Attendance Calendar & Logs',
      timetable: 'Smart Timetable & Schedules',
      fees: 'Fee Operations & Balance',
      academics: 'Academic Records & Transcripts',
      'attendance-orbit': '3D Attendance Orbit',
      'campus-map': 'AI Campus Digital Twin',
      'ai-predict': 'AI Risk Predictor',
      gamification: 'Badges & Streak Rewards',
      leaves: 'Leave Approvals Portal',
      reports: 'Master Reports & Exporter',
      security: 'Security & Audit Logs',
      departments: 'Departments & Faculties',
      'risk-watchlist': 'High Risk Watchlist'
    };
    return titles[tab] || 'Overview';
  };

  // Structured Categorized Navigation Dropdowns (PRD Requirement)
  const navCategories = [
    {
      id: 'academic',
      label: 'Academic',
      icon: BookOpen,
      items: [
        { id: 'calendar', name: 'Attendance Calendar', desc: 'Daily attendance logs & monthly timeline', icon: Calendar },
        { id: 'timetable', name: 'Smart Timetable', desc: 'Interactive weekly course schedules', icon: Clock },
        { id: 'academics', name: 'Subjects & Results', desc: 'Internal marks, SGPA & transcripts', icon: GraduationCap },
        { id: 'leaves', name: 'Leave Applications', desc: 'Medical & duty leave requests', icon: FileText }
      ]
    },
    {
      id: 'students',
      label: 'Students',
      icon: Users,
      items: [
        { id: 'overview', name: 'Student Dashboard', desc: 'Overall attendance %, quick check-ins', icon: LayoutDashboard },
        { id: 'attendance-orbit', name: 'Attendance Orbit', desc: '3D attendance distribution visualization', icon: Globe },
        { id: 'gamification', name: 'Badges & Streaks', desc: 'Gamified streak rewards & achievements', icon: Trophy },
        { id: 'reports', name: 'Student Reports', desc: 'Export PDF attendance certificates', icon: FileText }
      ]
    },
    {
      id: 'teachers',
      label: 'Teachers',
      icon: Briefcase,
      items: [
        { id: 'qr-generator', name: 'Launch QR Session', desc: 'Single-use OTP dynamic QR code generator', icon: QrCode },
        { id: 'timetable', name: 'Schedule Manager', desc: 'Faculty lecture slots & room assignments', icon: Clock },
        { id: 'academics', name: 'Marks & Internal Upload', desc: 'Batch upload student grades', icon: GraduationCap },
        { id: 'leaves', name: 'Leave Approvals', desc: 'Review & approve student leave requests', icon: CheckCircle2 }
      ]
    },
    {
      id: 'administration',
      label: 'Administration',
      icon: Building2,
      items: [
        { id: 'departments', name: 'Departments & Classes', desc: 'Manage CS, IT, ECE, ME faculties', icon: Building2 },
        { id: 'fees', name: 'Fee Operations', desc: 'Tuition balances, dues & digital receipts', icon: CreditCard },
        { id: 'security', name: 'Security & Audit Logs', desc: 'Biometric, GPS & system audit trails', icon: ShieldCheck },
        { id: 'settings', name: 'System Settings', desc: 'ERP policies, API keys & preferences', icon: Settings }
      ]
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: BarChart3,
      items: [
        { id: 'overview', name: 'Main Dashboard', desc: 'Real-time campus key performance metrics', icon: LayoutDashboard },
        { id: 'ai-predict', name: 'AI Risk Predictor', desc: 'Identify low attendance students early', icon: BrainCircuit },
        { id: 'campus-map', name: 'AI Campus Digital Twin', desc: '3D geofenced class tracking map', icon: Building2 },
        { id: 'reports', name: 'Master Exporter', desc: 'NAAC/NIRF compliant statistical reports', icon: FileText }
      ]
    }
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-[#020203]/85 backdrop-blur-xl shadow-xl transition-all duration-200">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-2.5 flex items-center justify-between gap-4">
        
        {/* Left Section: Brand Logo, College Workspace, Breadcrumbs */}
        <div className="flex items-center gap-3 lg:gap-5 shrink-0">
          
          {/* Sidebar Toggle Button */}
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="p-2 rounded-xl bg-[#0A0A0B] hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
              title="Toggle Sidebar Navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          {/* AQENIX / ATTEND.AI Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onNavigateTab('overview')}>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-indigo-500 p-0.5 shadow-md shadow-amber-500/20">
              <div className="w-full h-full bg-[#020203] rounded-[10px] flex items-center justify-center font-black text-amber-400 font-mono text-xs">
                AQ
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold tracking-tight text-white font-mono">
                  AQENIX<span className="text-amber-400">.AI</span>
                </span>
                <span className="hidden sm:inline-block text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/30">
                  ENTERPRISE
                </span>
              </div>
            </div>
          </div>

          <div className="hidden lg:block h-5 w-[1px] bg-zinc-800" />

          {/* College Logo & Workspace Badge */}
          {activeWorkspace && onOpenWorkspaceModal && (
            <button
              onClick={onOpenWorkspaceModal}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#0A0A0B] hover:bg-zinc-900 border border-zinc-800 hover:border-amber-400/50 transition-all font-mono text-xs text-left group"
              title="Click to Switch College Workspace or Register New College"
            >
              <div className="w-5 h-5 rounded-lg bg-amber-400/10 border border-amber-400/30 flex items-center justify-center shrink-0">
                <Building2 className="w-3 h-3 text-amber-400" />
              </div>
              <div className="truncate max-w-[150px] xl:max-w-[200px]">
                <div className="font-bold text-white text-[11px] truncate group-hover:text-amber-400 transition-colors">
                  {activeWorkspace.name}
                </div>
                <div className="text-[9px] text-zinc-500 truncate">{activeWorkspace.subdomain}.attendx.com</div>
              </div>
              <ChevronDown className="w-3 h-3 text-zinc-500 shrink-0 group-hover:text-amber-400" />
            </button>
          )}

          {/* Breadcrumb Navigation */}
          <div className="hidden xl:flex items-center gap-2 text-xs font-mono text-zinc-400">
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-300 font-semibold">{getBreadcrumbTitle(activeTab)}</span>
          </div>

        </div>

        {/* Categorized Mega-Menu Header Navigation (PRD Requirement: Clean, non-crowded) */}
        <nav className="hidden lg:flex items-center gap-1 font-sans text-xs">
          {navCategories.map((cat) => {
            const CatIcon = cat.icon;
            const isOpen = showCategoryMenu === cat.id;

            return (
              <div
                key={cat.id}
                className="relative"
                onMouseEnter={() => setShowCategoryMenu(cat.id)}
                onMouseLeave={() => setShowCategoryMenu(null)}
              >
                <button
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-medium transition-all ${
                    isOpen
                      ? 'bg-zinc-800 text-white font-semibold'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-900/80'
                  }`}
                >
                  <CatIcon className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{cat.label}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180 text-amber-400' : 'text-zinc-600'}`} />
                </button>

                {/* Dropdown Mega Menu */}
                {isOpen && (
                  <div className="absolute top-full left-0 mt-1 w-64 rounded-2xl bg-[#0A0A0B] border border-zinc-800 shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150 space-y-1">
                    <div className="px-3 py-1.5 text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wider border-b border-zinc-800/80">
                      {cat.label} Modules
                    </div>
                    {cat.items.map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            if (item.id === 'settings' && onOpenSettings) {
                              onOpenSettings();
                            } else if (item.id === 'qr-generator') {
                              onNavigateTab('overview');
                            } else {
                              onNavigateTab(item.id);
                            }
                            setShowCategoryMenu(null);
                          }}
                          className="w-full p-2.5 rounded-xl hover:bg-zinc-900/90 text-left transition-colors flex items-start gap-3 group"
                        >
                          <div className="p-1.5 rounded-lg bg-zinc-900 group-hover:bg-amber-400/10 group-hover:text-amber-400 text-zinc-400 border border-zinc-800 shrink-0 transition-colors">
                            <ItemIcon className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-zinc-200 group-hover:text-amber-400 transition-colors">
                              {item.name}
                            </div>
                            <div className="text-[10px] text-zinc-500 leading-tight">
                              {item.desc}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Center Section: Universal Search & AI Launcher */}
        <div className="hidden md:flex items-center gap-2">
          
          {/* Search Bar */}
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center justify-between bg-[#0A0A0B] hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-full pl-3.5 pr-2.5 py-1.5 text-xs text-zinc-400 w-48 xl:w-64 transition-all text-left shadow-inner group"
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-zinc-500 group-hover:text-amber-400 transition-colors" />
              <span className="truncate">Search commands...</span>
            </span>
            <kbd className="text-[10px] text-zinc-500 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800 font-mono flex items-center gap-0.5">
              <Command className="w-2.5 h-2.5" />K
            </kbd>
          </button>

          {/* AQENIX AI Launcher */}
          <button
            onClick={onOpenAiChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 via-amber-400/10 to-indigo-500/20 hover:from-amber-500/30 hover:to-indigo-500/30 text-amber-300 text-xs font-bold border border-amber-400/40 transition-all shadow-sm group font-mono"
            title="Open AQENIX AI Intelligent Assistant"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
            <span className="hidden xl:inline">AQENIX AI</span>
          </button>

          {/* Voice Command Button */}
          {onToggleVoiceListener && (
            <button
              onClick={onToggleVoiceListener}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-mono font-bold transition-all border ${
                isListeningVoice
                  ? 'bg-amber-400 text-black border-amber-300 shadow-md shadow-amber-400/20 animate-pulse'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-amber-400 border-zinc-800'
              }`}
              title={isListeningVoice ? "Voice Command Active" : "Click to Speak Commands"}
            >
              <Mic className={`w-3.5 h-3.5 ${isListeningVoice ? 'animate-bounce text-black' : 'text-amber-400'}`} />
            </button>
          )}

        </div>

        {/* Right Section: Language, Calendar, Alerts, Theme, Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* Calendar Quick Link */}
          <button
            onClick={() => onNavigateTab('calendar')}
            className="hidden sm:flex p-2 rounded-xl bg-[#0A0A0B] hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 transition-colors"
            title="Attendance Calendar & Logs"
          >
            <Calendar className="w-4 h-4" />
          </button>

          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowLanguageMenu(!showLanguageMenu)}
              className="p-2 rounded-xl bg-[#0A0A0B] hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors flex items-center gap-1 text-xs font-mono"
              title="Select Language"
            >
              <Globe className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline uppercase text-[10px] font-bold">{selectedLanguage.code}</span>
            </button>

            {showLanguageMenu && (
              <div className="absolute right-0 mt-2 w-44 rounded-2xl bg-[#0A0A0B] border border-zinc-800 shadow-2xl z-50 py-1 overflow-hidden font-mono text-xs">
                <div className="px-3 py-1.5 text-[10px] font-bold text-zinc-500 uppercase border-b border-zinc-800/80">
                  Select Language
                </div>
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setSelectedLanguage(lang);
                      setShowLanguageMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-zinc-800/60 transition-colors ${
                      selectedLanguage.code === lang.code ? 'text-amber-400 font-bold bg-zinc-900' : 'text-zinc-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                    </span>
                    {selectedLanguage.code === lang.code && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Live Alerts Bell */}
          <div className="relative">
            <button
              onClick={handleOpenNotifications}
              className="relative p-2 rounded-xl bg-[#0A0A0B] hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-black border-2 border-[#020203]">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#0A0A0B] border border-zinc-800 shadow-2xl z-50 p-3 overflow-hidden">
                <div className="flex items-center justify-between px-2 py-1.5 border-b border-zinc-800/80">
                  <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                    Live ERP Notifications
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono font-medium">
                    {notifications.length} alerts
                  </span>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-zinc-900 my-1">
                  {notifications.map((n) => (
                    <div key={n.id} className="p-3 hover:bg-zinc-900/50 transition-colors flex gap-3">
                      {n.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />}
                      {n.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
                      {n.type === 'info' && <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-semibold text-zinc-200">{n.title}</h4>
                          <span className="text-[10px] text-zinc-500 font-mono">{n.date}</span>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">{n.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* System Settings Modal Trigger */}
          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="p-2 rounded-xl bg-[#0A0A0B] hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors hidden sm:flex"
              title="System Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-xl bg-[#0A0A0B] hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors"
            title="Toggle Theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-300" />}
          </button>

          {/* Role & Persona Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-xl bg-[#0A0A0B] hover:bg-zinc-900 border border-zinc-800 transition-all text-xs font-medium text-zinc-200"
            >
              <div className="w-7 h-7 rounded-lg overflow-hidden border border-zinc-700 shrink-0">
                <img src={activeUser.avatar} alt={activeUser.name} className="w-full h-full object-cover" />
              </div>
              <div className="text-left hidden md:block">
                <div className="text-[11px] font-bold text-white truncate max-w-[100px]">{activeUser.name}</div>
                <div className={`text-[9px] font-bold capitalize ${roleBadgeColor.split(' ')[1]}`}>{activeUser.role}</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#0A0A0B] border border-zinc-800 shadow-2xl z-50 py-1.5 overflow-hidden font-sans">
                <div className="px-3.5 py-2 border-b border-zinc-800/80 text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wider">
                  Switch Role / Persona
                </div>
                {['student', 'teacher', 'admin', 'parent'].map((role) => {
                  const demoUser = DEMO_USERS.find(u => u.role === role);
                  const isCurrent = activeUser.role === role;
                  return (
                    <button
                      key={role}
                      onClick={() => handleRoleSelect(role as UserRole)}
                      className={`w-full text-left px-3.5 py-2 flex items-center justify-between text-xs hover:bg-zinc-800/50 transition-colors ${
                        isCurrent ? 'bg-zinc-800/80 text-white font-semibold' : 'text-zinc-400'
                      }`}
                    >
                      <div>
                        <div className="capitalize font-bold text-zinc-200">{role}</div>
                        <div className="text-[10px] text-zinc-500">{demoUser?.name}</div>
                      </div>
                      {isCurrent && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </button>
                  );
                })}

                {onOpenLogin && (
                  <div className="p-2 border-t border-zinc-800/80">
                    <button
                      onClick={() => {
                        setShowRoleMenu(false);
                        onOpenLogin();
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500/20 to-indigo-500/20 hover:from-amber-500/30 hover:to-indigo-500/30 border border-amber-500/30 text-amber-300 text-xs font-bold font-mono flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" /> AI Auth Portal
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
