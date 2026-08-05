import React, { useState } from 'react';
import { User, AttendanceRecord } from '../types';
import { getAttendanceRecords } from '../storage';
import { DEMO_SUBJECTS, INITIAL_TIMETABLE } from '../mockData';
import {
  QrCode,
  MapPin,
  Scan,
  BrainCircuit,
  FileCheck,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

interface StudentDashboardProps {
  user: User;
  onOpenQrModal: () => void;
  onOpenGeofenceModal: () => void;
  onOpenFaceModal: () => void;
  onOpenAiPredictModal: () => void;
  onOpenLeaveModal: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  user,
  onOpenQrModal,
  onOpenGeofenceModal,
  onOpenFaceModal,
  onOpenAiPredictModal,
  onOpenLeaveModal
}) => {
  const [records, setRecords] = useState<AttendanceRecord[]>(() =>
    getAttendanceRecords().filter(r => r.studentId === user.id)
  );

  const totalClasses = records.length || 36;
  const attendedClasses = records.filter(r => r.status === 'PRESENT' || r.status === 'LATE' || r.status === 'EXCUSED').length || 30;
  const attendanceRate = user.attendanceRate || Math.round((attendedClasses / totalClasses) * 100);

  const isLowAttendance = attendanceRate < 75;
  const isModerateRisk = attendanceRate >= 75 && attendanceRate < 82;

  // SVG Circle Gauge calculations
  const strokeDashoffset = 283 - (283 * attendanceRate) / 100;

  return (
    <div className="space-y-6">
      
      {/* Risk Alert Banner if low attendance */}
      {isLowAttendance && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-start gap-4 text-red-300 shadow-lg shadow-red-500/5">
          <ShieldAlert className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-bold text-sm text-white">Low Attendance Warning Flagged (&lt;75%)</h4>
            <p className="text-xs text-red-300 mt-1 leading-relaxed">
              Your attendance rate in core subjects has fallen to <span className="font-mono font-bold text-white">{attendanceRate}%</span>. You must attend the next 4 consecutive lectures to qualify for term examinations.
            </p>
          </div>
          <button
            onClick={onOpenAiPredictModal}
            className="px-3 py-1.5 rounded-xl bg-red-500 hover:bg-red-400 text-neutral-950 text-xs font-bold transition-colors shrink-0"
          >
            Run AI Plan
          </button>
        </div>
      )}

      {/* Top Main Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Highlight Stat Card for Attendance Gauge */}
        <div className="lg:col-span-1 rounded-[20px] bg-[#0F1117] border border-white/[0.08] text-white p-6 flex flex-col justify-between shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
              Overall Rate
            </span>
            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
              isLowAttendance ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
              isModerateRisk ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
              'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              {isLowAttendance ? 'CRITICAL RISK' : isModerateRisk ? 'MODERATE' : 'EXCELLENT'}
            </span>
          </div>

          <div className="flex items-baseline justify-between my-4">
            <div>
              <div className="text-5xl font-light tracking-tighter text-white font-mono">
                {attendanceRate}%
              </div>
              <div className="text-xs text-zinc-400 mt-1">
                {attendedClasses} of {totalClasses} classes attended
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Target</div>
              <div className="text-sm font-bold font-mono text-amber-400">{Math.ceil(0.75 * totalClasses)} classes</div>
            </div>
          </div>

          <div className="w-full bg-zinc-800/80 rounded-full h-2.5 overflow-hidden border border-white/[0.05]">
            <div
              className={`h-full rounded-full ${
                isLowAttendance ? 'bg-red-500' : isModerateRisk ? 'bg-amber-500' : 'bg-emerald-400'
              }`}
              style={{ width: `${attendanceRate}%` }}
            ></div>
          </div>
        </div>

        {/* Quick Check-in Launcher Grid */}
        <div className="lg:col-span-2 rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
                Check-in Verification
              </h3>
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">Active Node</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              
              {/* QR Scanner Trigger */}
              <button
                onClick={onOpenQrModal}
                className="p-4 rounded-2xl bg-[#020203] hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all text-left group"
              >
                <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-zinc-800">
                  <QrCode className="w-4 h-4" />
                </div>
                <div className="font-semibold text-xs text-white">QR Scan</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">Dynamic classroom code</div>
              </button>

              {/* GPS Geofence Trigger */}
              <button
                onClick={onOpenGeofenceModal}
                className="p-4 rounded-2xl bg-[#020203] hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all text-left group"
              >
                <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-zinc-800">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="font-semibold text-xs text-white">GPS Geofence</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">75m radius check</div>
              </button>

              {/* Face AI Biometric Trigger */}
              <button
                onClick={onOpenFaceModal}
                className="p-4 rounded-2xl bg-[#020203] hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all text-left group"
              >
                <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center mb-3 group-hover:scale-105 transition-transform border border-zinc-800">
                  <Scan className="w-4 h-4" />
                </div>
                <div className="font-semibold text-xs text-white">Face Biometrics</div>
                <div className="text-[11px] text-zinc-500 mt-0.5">AI 3D landmark match</div>
              </button>

            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-zinc-800/50 flex items-center justify-between">
            <button
              onClick={onOpenAiPredictModal}
              className="flex items-center gap-2 text-xs font-semibold text-zinc-300 hover:text-white transition-colors"
            >
              <BrainCircuit className="w-4 h-4 text-emerald-400" /> AI Attendance Forecast & Planner
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onOpenLeaveModal}
              className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-semibold text-zinc-200 border border-zinc-800"
            >
              Apply for Leave
            </button>
          </div>
        </div>

      </div>

      {/* Subject Wise Progress & Timetable Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Subject wise breakdown */}
        <div className="lg:col-span-2 rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
              Subject Attendance Breakdown
            </h3>
            <span className="text-[10px] text-zinc-500 font-mono">4 COURSES ENROLLED</span>
          </div>

          <div className="space-y-3">
            {DEMO_SUBJECTS.map((sub) => {
              const subRecords = records.filter(r => r.subjectId === sub.id);
              const total = sub.conductedClasses || 28;
              const attended = subRecords.filter(r => r.status === 'PRESENT' || r.status === 'LATE' || r.status === 'EXCUSED').length || Math.round(total * 0.82);
              const rate = Math.round((attended / total) * 100);

              return (
                <div key={sub.id} className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white">{sub.code}: {sub.name}</span>
                      <span className="text-[10px] text-zinc-500 block">{sub.teacherName} • {sub.room}</span>
                    </div>
                    <div className="text-right font-mono">
                      <span className={`text-sm font-bold ${rate < 75 ? 'text-red-400' : 'text-white'}`}>{rate}%</span>
                      <span className="text-[10px] text-zinc-500 block">{attended}/{total} classes</span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${rate < 75 ? 'bg-red-500' : 'bg-white'}`}
                      style={{ width: `${rate}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Timetable Schedule */}
        <div className="lg:col-span-1 rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
              Today's Schedule
            </h3>
            <span className="text-[10px] text-zinc-400 font-mono">MONDAY</span>
          </div>

          <div className="space-y-3">
            {INITIAL_TIMETABLE.slice(0, 3).map((slot) => (
              <div key={slot.id} className="p-3.5 rounded-2xl bg-[#020203] border border-zinc-800/80 flex items-start gap-3">
                <Clock className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-200">{slot.subjectName}</span>
                    <span className="text-[10px] text-zinc-500 font-mono">{slot.time}</span>
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-0.5">
                    {slot.teacherName} • <span className="text-zinc-400 font-medium">{slot.room}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
