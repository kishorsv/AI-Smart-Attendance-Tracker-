import React, { useState } from 'react';
import { User } from '../types';
import { DEMO_USERS } from '../mockData';
import {
  Building2,
  Users,
  AlertTriangle,
  TrendingUp,
  Mail,
  CheckCircle2,
  Search,
  BrainCircuit,
  Plus,
  ShieldAlert,
  BarChart3,
  QrCode,
  Mic,
  Activity,
  Radio,
  Zap,
  Volume2,
  ArrowUpRight
} from 'lucide-react';

interface AdminDashboardProps {
  user: User;
  onOpenAiSummaryModal: () => void;
  onOpenQrModal?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onOpenAiSummaryModal, onOpenQrModal }) => {
  const [notifiedStudentId, setNotifiedStudentId] = useState<string | null>(null);

  const departments = [
    { name: "Computer Science & Engineering", count: 420, avgAttendance: 86.4, riskCount: 4 },
    { name: "Electrical & Electronics", count: 350, avgAttendance: 81.2, riskCount: 6 },
    { name: "Mechanical Engineering", count: 280, avgAttendance: 79.5, riskCount: 8 },
    { name: "Business & Management", count: 370, avgAttendance: 89.1, riskCount: 2 }
  ];

  const voiceCommandStats = [
    { command: "Open Attendance", category: "Navigation", count: 542, percentage: 29.5, trend: "+14%" },
    { command: "Generate Report", category: "Exports", count: 418, percentage: 22.7, trend: "+8%" },
    { command: "Open Timetable", category: "Navigation", count: 312, percentage: 17.0, trend: "+12%" },
    { command: "Mark Attendance (QR)", category: "Actions", count: 265, percentage: 14.4, trend: "+25%" },
    { command: "Pay Fees / Dues", category: "Finance", count: 184, percentage: 10.0, trend: "+5%" },
    { command: "Switch Persona / Role", category: "Settings", count: 119, percentage: 6.4, trend: "+2%" }
  ];

  const highRiskStudents = DEMO_USERS.filter(u => u.role === 'student' && (u.attendanceRate || 80) < 75);

  const handleNotifyParent = (studentId: string) => {
    setNotifiedStudentId(studentId);
    setTimeout(() => setNotifiedStudentId(null), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Control */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Admin Control</h2>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-purple-400 font-bold uppercase tracking-wider">
              Master Control
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Campus-wide attendance monitoring, risk intervention, and analytics overview
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {onOpenQrModal && (
            <button
              onClick={onOpenQrModal}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs uppercase tracking-tight flex items-center gap-2 transition-all shadow-md font-mono"
            >
              <QrCode className="w-4 h-4" /> QR Generator
            </button>
          )}

          <button
            onClick={onOpenAiSummaryModal}
            className="px-4 py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight flex items-center gap-2 transition-all hover:bg-zinc-200 shadow-md"
          >
            <BrainCircuit className="w-4 h-4 text-emerald-600" /> Campus AI Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col justify-between">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Total Students</div>
          <div className="text-4xl font-light tracking-tighter font-mono text-white mt-2">
            1,420
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col justify-between">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Campus Average</div>
          <div className="text-4xl font-light tracking-tighter font-mono text-emerald-400 mt-2">
            84.8%
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col justify-between">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Risk Flagged</div>
          <div className="text-4xl font-light tracking-tighter font-mono text-red-400 mt-2">
            20
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col justify-between">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Departments</div>
          <div className="text-4xl font-light tracking-tighter font-mono text-white mt-2">
            4
          </div>
        </div>
      </div>

      {/* Department Attendance Performance & Watchlist Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Department Attendance Bars */}
        <div className="rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-white" /> Department Attendance Averages
            </h3>
            <span className="text-[10px] text-zinc-500 font-mono">4 DEPARTMENTS</span>
          </div>

          <div className="space-y-4">
            {departments.map((dept, i) => (
              <div key={i} className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-white">{dept.name}</span>
                    <span className="text-[10px] text-zinc-500 block">{dept.count} Students • {dept.riskCount} Risk Flags</span>
                  </div>
                  <span className="text-sm font-mono font-bold text-white">{dept.avgAttendance}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-500"
                    style={{ width: `${dept.avgAttendance}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* High Risk Low Attendance Watchlist */}
        <div className="rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest flex items-center gap-2 text-red-400">
              <ShieldAlert className="w-4 h-4 text-red-400" /> Low Attendance Risk Watchlist (&lt;75%)
            </h3>
            <span className="text-[10px] text-red-400 font-mono">IMMEDIATE ACTION</span>
          </div>

          <div className="space-y-3">
            {highRiskStudents.map((s) => (
              <div key={s.id} className="p-4 rounded-2xl bg-[#020203] border border-red-500/20 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img src={s.avatar} alt={s.name} className="w-9 h-9 rounded-full object-cover border border-zinc-700" />
                  <div>
                    <div className="text-xs font-semibold text-white">{s.name}</div>
                    <div className="text-[10px] text-zinc-500 font-mono">{s.rollNo} • {s.className}</div>
                  </div>
                </div>

                <div className="text-right flex items-center gap-3">
                  <div className="font-mono text-xs font-bold text-red-400">
                    {s.attendanceRate}%
                    <span className="text-[9px] text-zinc-500 block uppercase font-normal">Rate</span>
                  </div>

                  <button
                    onClick={() => handleNotifyParent(s.id)}
                    className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-colors text-xs flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    {notifiedStudentId === s.id ? 'Sent!' : 'Alert'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Voice Usage & Command Pattern Analytics Widget */}
      <div className="rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-6">
        
        {/* Widget Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-400/10 border border-amber-400/30 text-amber-400 shrink-0">
              <Mic className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Voice Command & Navigation Intelligence
                </h3>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono font-bold border border-emerald-500/30">
                  96.4% ACCURACY
                </span>
              </div>
              <p className="text-[11px] text-zinc-500">
                Most frequent spoken commands used by students, faculty, and administrators
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px]">
            <span className="px-3 py-1.5 rounded-xl bg-[#020203] border border-zinc-800 text-zinc-400 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-amber-400" /> Live Telemetry
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-[#020203] border border-zinc-800 text-zinc-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-sky-400" /> Avg Latency: 340ms
            </span>
          </div>
        </div>

        {/* Voice Command Overview KPI Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono">
          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 space-y-1">
            <div className="text-[10px] text-zinc-500 uppercase font-bold">Total Voice Queries</div>
            <div className="text-2xl font-black text-white">1,840</div>
            <div className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> +18.2% this week
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 space-y-1">
            <div className="text-[10px] text-zinc-500 uppercase font-bold">Active Voice Users</div>
            <div className="text-2xl font-black text-amber-400">820</div>
            <div className="text-[10px] text-zinc-400 font-normal">Students & Faculty</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 space-y-1">
            <div className="text-[10px] text-zinc-500 uppercase font-bold">Top Voice Intent</div>
            <div className="text-lg font-black text-white truncate">Open Attendance</div>
            <div className="text-[10px] text-sky-400 font-normal">542 occurrences (29.5%)</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 space-y-1">
            <div className="text-[10px] text-zinc-500 uppercase font-bold">Navigation Efficiency</div>
            <div className="text-2xl font-black text-emerald-400">-65%</div>
            <div className="text-[10px] text-zinc-400 font-normal">Faster than UI clicks</div>
          </div>
        </div>

        {/* Voice Command Frequency Breakdown List */}
        <div className="space-y-3 pt-2">
          <div className="text-[11px] font-mono uppercase font-bold text-zinc-400 tracking-wider flex items-center justify-between">
            <span>Frequently Spoken Commands Roster</span>
            <span className="text-[10px] text-zinc-500">SORTED BY FREQUENCY</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {voiceCommandStats.map((item, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 hover:border-amber-400/40 transition-all space-y-2 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-amber-400 font-bold flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <span className="text-xs font-bold text-white font-mono truncate group-hover:text-amber-400 transition-colors">
                      "{item.command}"
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 font-mono text-xs">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400">
                      {item.category}
                    </span>
                    <span className="font-bold text-white">{item.count}</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1.5 rounded-full bg-zinc-900 overflow-hidden border border-zinc-800/50">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 transition-all duration-500"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
                  <span>{item.percentage}% of total voice navigation</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                    {item.trend} <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
