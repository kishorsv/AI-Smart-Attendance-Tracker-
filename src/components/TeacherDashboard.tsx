import React, { useState } from 'react';
import { User, AttendanceStatus, AttendanceRecord } from '../types';
import { DEMO_USERS, DEMO_SUBJECTS } from '../mockData';
import { getAttendanceRecords, batchSaveAttendance } from '../storage';
import {
  QrCode,
  CheckSquare,
  BrainCircuit,
  UserCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  Save,
  Users
} from 'lucide-react';

interface TeacherDashboardProps {
  user: User;
  onOpenQrModal: () => void;
  onOpenAiSummaryModal: () => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  user,
  onOpenQrModal,
  onOpenAiSummaryModal
}) => {
  const [selectedSubjectId, setSelectedSubjectId] = useState(DEMO_SUBJECTS[0].id);
  const selectedSubject = DEMO_SUBJECTS.find(s => s.id === selectedSubjectId) || DEMO_SUBJECTS[0];

  // Students list for CS-3A
  const classStudents = DEMO_USERS.filter(u => u.role === 'student');

  // Attendance state map for live grid: studentId -> status
  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttendanceStatus>>(() => {
    const initial: Record<string, AttendanceStatus> = {};
    classStudents.forEach(s => {
      initial[s.id] = s.attendanceRate && s.attendanceRate < 75 ? 'ABSENT' : 'PRESENT';
    });
    return initial;
  });

  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendanceMap(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSaveAttendance = () => {
    const recordsToSave = classStudents.map(student => ({
      studentId: student.id,
      studentName: student.name,
      rollNo: student.rollNo || "CS2024-000",
      classId: student.classId || "cls_cs3a",
      className: selectedSubject.className,
      subjectId: selectedSubject.id,
      subjectName: selectedSubject.name,
      date: new Date().toISOString().split('T')[0],
      status: attendanceMap[student.id] || 'PRESENT',
      verificationMethod: 'MANUAL' as const,
      remarks: 'Teacher Manual Attendance Sheet'
    }));

    batchSaveAttendance(recordsToSave);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 3000);
  };

  const presentCount = Object.values(attendanceMap).filter(s => s === 'PRESENT').length;
  const absentCount = Object.values(attendanceMap).filter(s => s === 'ABSENT').length;
  const lateCount = Object.values(attendanceMap).filter(s => s === 'LATE').length;

  return (
    <div className="space-y-6">
      
      {/* Top Controls & Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest">Teacher Console</h2>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-emerald-400 font-bold uppercase tracking-wider">
              Active Session
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Manage attendance for {selectedSubject.code} - {selectedSubject.name} ({selectedSubject.className})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-zinc-200 font-medium focus:outline-none focus:border-zinc-700"
          >
            {DEMO_SUBJECTS.map(s => (
              <option key={s.id} value={s.id}>{s.code} - {s.className}</option>
            ))}
          </select>

          <button
            onClick={onOpenQrModal}
            className="px-4 py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight flex items-center gap-2 transition-all hover:bg-zinc-200 shadow-md"
          >
            <QrCode className="w-4 h-4" /> Live QR Session
          </button>

          <button
            onClick={onOpenAiSummaryModal}
            className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-semibold text-xs flex items-center gap-2 border border-zinc-800"
          >
            <BrainCircuit className="w-4 h-4 text-emerald-400" /> AI Class Insights
          </button>
        </div>
      </div>

      {/* Class Overview Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col justify-between">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Total Students</div>
          <div className="text-4xl font-light tracking-tighter font-mono text-white mt-2">
            {classStudents.length}
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col justify-between">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Present Today</div>
          <div className="text-4xl font-light tracking-tighter font-mono text-emerald-400 mt-2">
            {presentCount}
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col justify-between">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Absent</div>
          <div className="text-4xl font-light tracking-tighter font-mono text-red-400 mt-2">
            {absentCount}
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col justify-between">
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Late / Excused</div>
          <div className="text-4xl font-light tracking-tighter font-mono text-amber-400 mt-2">
            {lateCount}
          </div>
        </div>
      </div>

      {/* Interactive Class Attendance Sheet */}
      <div className="rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-white" /> Class Attendance Sheet
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">Toggle status for each student in {selectedSubject.className}</p>
          </div>

          <button
            onClick={handleSaveAttendance}
            className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight flex items-center gap-2 transition-all hover:bg-zinc-200"
          >
            <Save className="w-4 h-4" />
            {savedFeedback ? 'Records Saved!' : 'Save Sheet'}
          </button>
        </div>

        {savedFeedback && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Successfully recorded attendance for {classStudents.length} students into institutional database.
          </div>
        )}

        <div className="overflow-x-auto rounded-2xl border border-zinc-800/80">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-[#020203] text-zinc-500 font-mono text-[10px] uppercase tracking-widest border-b border-zinc-800">
              <tr>
                <th className="p-3.5">Roll No</th>
                <th className="p-3.5">Student Name</th>
                <th className="p-3.5">Overall Rate</th>
                <th className="p-3.5 text-center">Status Selection</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 bg-[#0A0A0B]">
              {classStudents.map((s) => {
                const currentStatus = attendanceMap[s.id] || 'PRESENT';
                const isLow = (s.attendanceRate || 80) < 75;

                return (
                  <tr key={s.id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="p-3.5 font-mono text-zinc-500">{s.rollNo}</td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <img src={s.avatar} alt={s.name} className="w-7 h-7 rounded-full object-cover border border-zinc-700" />
                        <div>
                          <div className="font-medium text-white">{s.name}</div>
                          <div className="text-[10px] text-zinc-500">{s.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono">
                      <span className={`font-bold ${isLow ? 'text-red-400' : 'text-white'}`}>
                        {s.attendanceRate || 80}%
                      </span>
                      {isLow && <span className="text-[9px] text-red-400 block font-sans uppercase">Risk Flag</span>}
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        {(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'] as const).map((st) => (
                          <button
                            key={st}
                            onClick={() => handleStatusChange(s.id, st)}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold tracking-wider transition-all border ${
                              currentStatus === st
                                ? st === 'PRESENT' ? 'bg-white text-black border-white shadow-sm font-bold'
                                  : st === 'ABSENT' ? 'bg-red-500 text-white border-red-400 shadow-sm font-bold'
                                  : st === 'LATE' ? 'bg-amber-400 text-black border-amber-300 shadow-sm font-bold'
                                  : 'bg-zinc-800 text-white border-zinc-600 shadow-sm font-bold'
                                : 'bg-[#020203] text-zinc-500 border-zinc-800 hover:bg-zinc-800 hover:text-white'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
