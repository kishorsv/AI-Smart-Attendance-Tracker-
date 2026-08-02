import React, { useState } from 'react';
import { User } from '../types';
import { DEMO_USERS, DEMO_SUBJECTS } from '../mockData';
import { getAttendanceRecords } from '../storage';
import { Heart, UserCheck, CheckCircle2, AlertTriangle, CalendarDays, Mail, MessageSquare } from 'lucide-react';

interface ParentDashboardProps {
  user: User;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({ user }) => {
  // Parent is monitoring child Alex Vance
  const child = DEMO_USERS.find(u => u.role === 'student') || DEMO_USERS[0];
  const records = getAttendanceRecords().filter(r => r.studentId === child.id);
  const [messageSent, setMessageSent] = useState(false);

  return (
    <div className="space-y-6">
      
      {/* Child Profile Card Banner */}
      <div className="p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img src={child.avatar} alt={child.name} className="w-14 h-14 rounded-2xl object-cover border border-zinc-700" />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-white">{child.name}</h2>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 font-bold uppercase tracking-wider">
                PARENT MONITORING
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Roll No: <span className="text-zinc-300 font-mono">{child.rollNo}</span> • Class: <span className="text-zinc-300">{child.className}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-[#020203] border border-zinc-800 text-right font-mono">
            <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-sans">Child Attendance</div>
            <div className="text-xl font-light tracking-tighter text-white">{child.attendanceRate}%</div>
          </div>

          <button
            onClick={() => {
              setMessageSent(true);
              setTimeout(() => setMessageSent(false), 3000);
            }}
            className="px-4 py-2.5 rounded-xl bg-white text-black text-xs font-bold uppercase tracking-tight flex items-center gap-2 hover:bg-zinc-200 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            {messageSent ? 'Message Sent!' : 'Message Teacher'}
          </button>
        </div>
      </div>

      {/* Subject Wise Performance */}
      <div className="rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
        <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
          Child's Subject Attendance Record
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DEMO_SUBJECTS.map((sub) => {
            const subRecs = records.filter(r => r.subjectId === sub.id);
            const total = sub.conductedClasses || 28;
            const attended = Math.round(total * 0.85);
            const rate = Math.round((attended / total) * 100);

            return (
              <div key={sub.id} className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-white">{sub.code}: {sub.name}</span>
                    <span className="text-[10px] text-zinc-500 block">{sub.teacherName}</span>
                  </div>
                  <span className="font-mono font-bold text-white">{rate}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div className="h-full rounded-full bg-white" style={{ width: `${rate}%` }}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Activity Timeline */}
      <div className="rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
        <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-white" /> Recent Daily Logs
        </h3>

        <div className="divide-y divide-zinc-800/60">
          {records.slice(0, 5).map((r) => (
            <div key={r.id} className="py-3 flex items-center justify-between text-xs">
              <div>
                <span className="font-medium text-zinc-200">{r.subjectName}</span>
                <span className="text-[10px] text-zinc-500 block font-mono">{r.timestamp}</span>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                r.status === 'PRESENT' ? 'bg-zinc-800 text-white border border-zinc-700' :
                r.status === 'LATE' ? 'bg-amber-400 text-black' :
                'bg-red-500 text-white'
              }`}>
                {r.status} ({r.verificationMethod})
              </span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
