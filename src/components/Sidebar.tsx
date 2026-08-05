import React, { useState } from 'react';
import { UserRole } from '../types';
import {
  LayoutDashboard,
  QrCode,
  MapPin,
  BrainCircuit,
  CalendarDays,
  FileCheck,
  FileSpreadsheet,
  CheckSquare,
  Building2,
  AlertTriangle,
  Trophy,
  ShieldCheck,
  Clock,
  Globe,
  CreditCard,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Star,
  History,
  Sparkles,
  ChevronDown
} from 'lucide-react';

interface SidebarProps {
  role: UserRole;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onOpenWorkspaceModal?: () => void;
  activeWorkspaceName?: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  category?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  role,
  activeTab,
  onTabChange,
  onOpenWorkspaceModal,
  activeWorkspaceName,
  isCollapsed = false,
  onToggleCollapse
}) => {
  // Favorites list state (stored locally in React state)
  const [favoriteTabIds, setFavoriteTabIds] = useState<string[]>(['overview', 'calendar', 'timetable']);
  // Recently used tabs queue
  const [recentlyUsedTabIds, setRecentlyUsedTabIds] = useState<string[]>(['overview']);

  const toggleFavorite = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    if (favoriteTabIds.includes(tabId)) {
      setFavoriteTabIds(favoriteTabIds.filter(id => id !== tabId));
    } else {
      setFavoriteTabIds([...favoriteTabIds, tabId]);
    }
  };

  const handleSelectTab = (tabId: string) => {
    onTabChange(tabId);
    // Push to recently used
    setRecentlyUsedTabIds(prev => {
      const filtered = prev.filter(id => id !== tabId);
      return [tabId, ...filtered].slice(0, 4);
    });
  };

  const getNavItems = (): NavItem[] => {
    switch (role) {
      case 'student':
        return [
          { id: 'overview', label: 'Overview', icon: LayoutDashboard, category: 'Core' },
          { id: 'mark', label: 'Mark Attendance', icon: QrCode, category: 'Core' },
          { id: 'fees', label: 'Fee Management', icon: CreditCard, category: 'Finance' },
          { id: 'academics', label: 'Academic Records', icon: GraduationCap, category: 'Academic' },
          { id: 'attendance-orbit', label: 'Attendance Orbit', icon: Globe, category: 'Analytics' },
          { id: 'campus-map', label: 'AI Campus Map', icon: Building2, category: 'Campus' },
          { id: 'ai-predict', label: 'AI Predictor', icon: BrainCircuit, category: 'Analytics' },
          { id: 'gamification', label: 'Badges & Streaks', icon: Trophy, category: 'Rewards' },
          { id: 'timetable', label: 'Smart Timetable', icon: Clock, category: 'Academic' },
          { id: 'calendar', label: 'Calendar & Logs', icon: CalendarDays, category: 'Academic' },
          { id: 'leaves', label: 'Leave Requests', icon: FileCheck, category: 'Core' },
          { id: 'reports', label: 'Reports', icon: FileSpreadsheet, category: 'Analytics' }
        ];
      case 'teacher':
        return [
          { id: 'overview', label: 'Class Dashboard', icon: LayoutDashboard, category: 'Core' },
          { id: 'qr-generator', label: 'Launch QR Session', icon: QrCode, category: 'Core' },
          { id: 'academics', label: 'Academic & Marks', icon: GraduationCap, category: 'Academic' },
          { id: 'campus-map', label: 'Campus Digital Twin', icon: Building2, category: 'Campus' },
          { id: 'quick-mark', label: 'Class Attendance Sheet', icon: CheckSquare, category: 'Core' },
          { id: 'timetable', label: 'Schedule Manager', icon: Clock, category: 'Academic' },
          { id: 'ai-analytics', label: 'AI Class Analytics', icon: BrainCircuit, category: 'Analytics' },
          { id: 'leaves', label: 'Leave Approvals', icon: FileCheck, category: 'Core' },
          { id: 'reports', label: 'Export Reports', icon: FileSpreadsheet, category: 'Analytics' }
        ];
      case 'admin':
        return [
          { id: 'overview', label: 'Institutional Dashboard', icon: LayoutDashboard, category: 'Core' },
          { id: 'fees', label: 'Fee Operations', icon: CreditCard, category: 'Finance' },
          { id: 'academics', label: 'Academic Portal', icon: GraduationCap, category: 'Academic' },
          { id: 'campus-map', label: 'AI Campus Digital Twin', icon: Building2, category: 'Campus' },
          { id: 'ai-analytics', label: 'AI Campus Insights', icon: BrainCircuit, category: 'Analytics' },
          { id: 'departments', label: 'Departments & Classes', icon: Building2, category: 'Core' },
          { id: 'risk-watchlist', label: 'High Risk Watchlist', icon: AlertTriangle, category: 'Analytics' },
          { id: 'security', label: 'Security & Audit Logs', icon: ShieldCheck, category: 'Security' },
          { id: 'timetable', label: 'Master Timetable', icon: Clock, category: 'Academic' },
          { id: 'leaves', label: 'System Leave Logs', icon: FileCheck, category: 'Core' },
          { id: 'reports', label: 'Master Exporter', icon: FileSpreadsheet, category: 'Analytics' }
        ];
      case 'parent':
        return [
          { id: 'overview', label: 'Child Overview', icon: LayoutDashboard, category: 'Core' },
          { id: 'fees', label: 'Fee Status & Receipts', icon: CreditCard, category: 'Finance' },
          { id: 'academics', label: 'Academic Progress', icon: GraduationCap, category: 'Academic' },
          { id: 'attendance-orbit', label: 'Attendance Orbit', icon: Globe, category: 'Analytics' },
          { id: 'calendar', label: 'Attendance Timeline', icon: CalendarDays, category: 'Academic' },
          { id: 'gamification', label: 'Badges & Streaks', icon: Trophy, category: 'Rewards' },
          { id: 'leaves', label: 'Leave Status', icon: FileCheck, category: 'Core' },
          { id: 'reports', label: 'Download Statements', icon: FileSpreadsheet, category: 'Analytics' }
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  // Find items in Favorites
  const favoriteItems = navItems.filter(item => favoriteTabIds.includes(item.id));

  return (
    <aside
      className={`relative shrink-0 bg-[#0A0A0B] border-r border-white/10 transition-all duration-300 ease-in-out flex flex-col justify-between ${
        isCollapsed ? 'w-[72px]' : 'w-[260px]'
      } hidden md:flex z-30`}
    >
      {/* Top Collapse Toggle Control */}
      {onToggleCollapse && (
        <button
          onClick={onToggleCollapse}
          className="absolute -right-3 top-6 w-6 h-6 rounded-full bg-[#0A0A0B] border border-zinc-700 text-zinc-300 hover:text-white hover:border-amber-400 flex items-center justify-center z-20 shadow-md transition-all"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      )}

      <div className="p-3 space-y-5 overflow-y-auto max-h-[calc(100vh-80px)]">

        {/* Favorites Quick Access Section (PRD Feature) */}
        {!isCollapsed && favoriteItems.length > 0 && (
          <div className="space-y-1">
            <div className="px-2 py-1 flex items-center justify-between text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
              <span className="flex items-center gap-1.5">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> FAVORITES
              </span>
              <span className="text-zinc-600 font-normal">{favoriteItems.length}</span>
            </div>
            <div className="space-y-0.5">
              {favoriteItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={`fav-${item.id}`}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
                      isActive
                        ? 'bg-amber-400/10 text-amber-400 border border-amber-400/30 font-bold'
                        : 'text-zinc-300 hover:bg-zinc-900/80 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 text-amber-400 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <Star
                      onClick={(e) => toggleFavorite(e, item.id)}
                      className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0 hover:scale-125 transition-transform"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Nav Items Categorized */}
        <div className="space-y-4">
          <div className={`px-2 text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-widest ${isCollapsed ? 'text-center' : ''}`}>
            {isCollapsed ? 'NAV' : `${role.toUpperCase()} NAVIGATION`}
          </div>

          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isFav = favoriteTabIds.includes(item.id);

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                    isActive
                      ? 'bg-gradient-to-r from-zinc-800 to-zinc-900 text-white border border-zinc-700/80 font-bold shadow-sm'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60'
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-amber-400' : 'text-zinc-500 group-hover:text-zinc-300'}`} />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </div>

                  {!isCollapsed && (
                    <Star
                      onClick={(e) => toggleFavorite(e, item.id)}
                      className={`w-3.5 h-3.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity hover:scale-125 ${
                        isFav ? 'opacity-100 fill-amber-400 text-amber-400' : 'text-zinc-600 hover:text-amber-400'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Bottom Workspace Context Footer */}
      {!isCollapsed && (
        <div className="p-3 border-t border-zinc-800/80 space-y-2">
          {onOpenWorkspaceModal && (
            <button
              onClick={onOpenWorkspaceModal}
              className="w-full text-left p-3 rounded-2xl bg-[#020203] hover:bg-zinc-900 border border-zinc-800 hover:border-amber-400/50 transition-all space-y-1 group"
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-amber-400 font-bold">
                <span className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" /> CAMPUS ERP
                </span>
                <span className="text-zinc-500 group-hover:text-amber-400">&rarr;</span>
              </div>
              <div className="text-xs font-bold text-white truncate">
                {activeWorkspaceName || 'Oxford Institute'}
              </div>
              <div className="text-[9px] text-zinc-500 font-mono">
                Isolated Workspace Active
              </div>
            </button>
          )}

          <div className="bg-[#020203] p-2.5 rounded-xl border border-zinc-800/80 flex items-center justify-between text-[10px] font-mono">
            <span className="text-zinc-500">System Status</span>
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              ONLINE
            </span>
          </div>
        </div>
      )}
    </aside>
  );
};
