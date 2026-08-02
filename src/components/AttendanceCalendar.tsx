import React, { useState } from 'react';
import { User, AttendanceRecord } from '../types';
import { getAttendanceRecords } from '../storage';
import { DEMO_SUBJECTS } from '../mockData';
import { AttendanceHeatmap } from './AttendanceHeatmap';
import {
  CalendarDays,
  Filter,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Clock,
  Grid,
  Calendar as CalendarIcon,
  RotateCcw,
  SlidersHorizontal,
  Sparkles
} from 'lucide-react';

interface AttendanceCalendarProps {
  user: User;
}

export const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ user }) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [calendarView, setCalendarView] = useState<'heatmap' | 'month'>('heatmap');

  // Date Range & Semester Filter State
  const [rangePreset, setRangePreset] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const todayStr = new Date().toISOString().split('T')[0];

  const presetTitles: Record<string, string> = {
    all: 'Full Academic Year (12 Months)',
    spring26: 'Spring Semester 2026',
    fall25: 'Fall Semester 2025',
    spring25: 'Spring Semester 2025',
    '30days': 'Past 30 Days',
    '90days': 'Past 90 Days',
    custom: 'Custom Date Range'
  };

  const handlePresetChange = (preset: string) => {
    setRangePreset(preset);
    const today = new Date();

    if (preset === 'all') {
      setStartDate('');
      setEndDate('');
    } else if (preset === 'spring26') {
      setStartDate('2026-01-01');
      setEndDate('2026-06-30');
    } else if (preset === 'fall25') {
      setStartDate('2025-07-01');
      setEndDate('2025-12-31');
    } else if (preset === 'spring25') {
      setStartDate('2025-01-01');
      setEndDate('2025-06-30');
    } else if (preset === '30days') {
      const past30 = new Date();
      past30.setDate(past30.getDate() - 30);
      setStartDate(past30.toISOString().split('T')[0]);
      setEndDate(todayStr);
    } else if (preset === '90days') {
      const past90 = new Date();
      past90.setDate(past90.getDate() - 90);
      setStartDate(past90.toISOString().split('T')[0]);
      setEndDate(todayStr);
    }
  };

  const allRecords = getAttendanceRecords().filter(r => user.role === 'student' ? r.studentId === user.id : true);
  
  // Filter records by subject AND date range
  const filteredRecords = allRecords.filter(r => {
    if (selectedSubject !== 'all' && r.subjectId !== selectedSubject) return false;
    if (startDate && r.date < startDate) return false;
    if (endDate && r.date > endDate) return false;
    return true;
  });

  // Map of date string YYYY-MM-DD -> records
  const dateMap: Record<string, AttendanceRecord[]> = {};
  filteredRecords.forEach(r => {
    if (!dateMap[r.date]) dateMap[r.date] = [];
    dateMap[r.date].push(r);
  });

  // Current Month Grid rendering
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth(); // 0-indexed

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = today.toLocaleString('default', { month: 'long' });

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const selectedDayRecords = dateMap[selectedDate] || [];

  return (
    <div className="space-y-6">
      
      {/* Top Header & View Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800">
        <div>
          <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-white" /> Attendance Calendar & Timeline
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Visual 12-month D3 density map, monthly activity logs, and daily status history
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          
          {/* Sub-view switcher: Heatmap vs Monthly Grid */}
          <div className="flex items-center bg-[#020203] p-1 rounded-2xl border border-zinc-800 text-xs font-mono">
            <button
              onClick={() => setCalendarView('heatmap')}
              className={`px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                calendarView === 'heatmap' ? 'bg-white text-black font-bold shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Grid className="w-3.5 h-3.5" /> 12-Month D3 Heatmap
            </button>
            <button
              onClick={() => setCalendarView('month')}
              className={`px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                calendarView === 'month' ? 'bg-white text-black font-bold shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" /> Monthly Grid
            </button>
          </div>

          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs font-medium text-zinc-200 focus:outline-none focus:border-zinc-700"
          >
            <option value="all">All Enrolled Subjects</option>
            {DEMO_SUBJECTS.map(s => (
              <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Date Range & Semester Filter Bar */}
      <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-semibold text-white uppercase tracking-widest font-mono">
              Date Range & Semester Filter
            </span>
          </div>

          {/* Quick Preset Pills */}
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
            <button
              onClick={() => handlePresetChange('all')}
              className={`px-3 py-1.5 rounded-xl border transition-all ${
                rangePreset === 'all'
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-[#020203] text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              All (12 Months)
            </button>
            <button
              onClick={() => handlePresetChange('spring26')}
              className={`px-3 py-1.5 rounded-xl border transition-all ${
                rangePreset === 'spring26'
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-[#020203] text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              Spring 2026
            </button>
            <button
              onClick={() => handlePresetChange('fall25')}
              className={`px-3 py-1.5 rounded-xl border transition-all ${
                rangePreset === 'fall25'
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-[#020203] text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              Fall 2025
            </button>
            <button
              onClick={() => handlePresetChange('spring25')}
              className={`px-3 py-1.5 rounded-xl border transition-all ${
                rangePreset === 'spring25'
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-[#020203] text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              Spring 2025
            </button>
            <button
              onClick={() => handlePresetChange('30days')}
              className={`px-3 py-1.5 rounded-xl border transition-all ${
                rangePreset === '30days'
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-[#020203] text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              Past 30 Days
            </button>
            <button
              onClick={() => handlePresetChange('90days')}
              className={`px-3 py-1.5 rounded-xl border transition-all ${
                rangePreset === '90days'
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-[#020203] text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              Past 90 Days
            </button>
            <button
              onClick={() => setRangePreset('custom')}
              className={`px-3 py-1.5 rounded-xl border transition-all ${
                rangePreset === 'custom'
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-[#020203] text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              Custom Range
            </button>
          </div>

        </div>

        {/* Date Inputs for Custom Start & End Date */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-zinc-800/80 font-mono text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-zinc-500 font-bold uppercase text-[10px]">Start Date:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setRangePreset('custom');
                }}
                className="px-3 py-1.5 rounded-xl bg-[#020203] border border-zinc-800 text-white focus:outline-none focus:border-zinc-600 text-xs"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-zinc-500 font-bold uppercase text-[10px]">End Date:</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setRangePreset('custom');
                }}
                className="px-3 py-1.5 rounded-xl bg-[#020203] border border-zinc-800 text-white focus:outline-none focus:border-zinc-600 text-xs"
              />
            </div>

            {(startDate || endDate || rangePreset !== 'all') && (
              <button
                onClick={() => handlePresetChange('all')}
                className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-amber-400 border border-zinc-800 text-[11px] font-bold transition-all flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset Filter
              </button>
            )}
          </div>

          <div className="text-[11px] text-zinc-500">
            Showing <strong className="text-white">{filteredRecords.length}</strong> records in range
            {presetTitles[rangePreset] ? ` (${presetTitles[rangePreset]})` : ''}
          </div>
        </div>
      </div>

      {/* Main View Mode Content */}
      {calendarView === 'heatmap' ? (
        <AttendanceHeatmap
          records={filteredRecords}
          user={user}
          onSelectDate={(d) => setSelectedDate(d)}
          startDateRange={startDate}
          endDateRange={endDate}
          presetTitle={presetTitles[rangePreset]}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Calendar Grid View */}
          <div className="lg:col-span-2 rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
                {monthName} {year}
              </h3>
              <div className="flex items-center gap-3 text-xs text-zinc-500 font-mono">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-white inline-block"></span> Present</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400 inline-block"></span> Absent</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400 inline-block"></span> Late</span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-mono font-bold text-zinc-500 uppercase py-2 border-b border-zinc-800">
              <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {daysArray.map((dayNum) => {
                const dateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${dayNum.toString().padStart(2, '0')}`;
                const dayRecs = dateMap[dateStr] || [];
                const isSelected = selectedDate === dateStr;

                let dayStatusColor = 'bg-[#020203] text-zinc-400 border-zinc-800/80';
                if (dayRecs.length > 0) {
                  const hasAbsent = dayRecs.some(r => r.status === 'ABSENT');
                  const hasLate = dayRecs.some(r => r.status === 'LATE');
                  if (hasAbsent) dayStatusColor = 'bg-red-500/10 border-red-500/30 text-red-300 font-bold';
                  else if (hasLate) dayStatusColor = 'bg-amber-500/10 border-amber-500/30 text-amber-300 font-bold';
                  else dayStatusColor = 'bg-zinc-800/80 border-zinc-700 text-white font-bold';
                }

                return (
                  <button
                    key={dayNum}
                    onClick={() => setSelectedDate(dateStr)}
                    className={`h-12 rounded-2xl border p-1.5 flex flex-col items-center justify-between text-xs transition-all ${dayStatusColor} ${
                      isSelected ? 'ring-2 ring-white border-white scale-105 shadow-md' : 'hover:border-zinc-700'
                    }`}
                  >
                    <span className="font-mono text-[11px]">{dayNum}</span>
                    {dayRecs.length > 0 && (
                      <div className="flex gap-0.5">
                        {dayRecs.slice(0, 3).map((r, i) => (
                          <span
                            key={i}
                            className={`w-1.5 h-1.5 rounded-full ${
                              r.status === 'PRESENT' ? 'bg-white' : r.status === 'ABSENT' ? 'bg-red-400' : 'bg-amber-400'
                            }`}
                          ></span>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Log Details */}
          <div className="lg:col-span-1 rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
                Logs for {selectedDate}
              </h3>
              <span className="text-[10px] text-zinc-500">{selectedDayRecords.length} records</span>
            </div>

            {selectedDayRecords.length === 0 ? (
              <div className="py-12 text-center text-zinc-500 text-xs">
                No attendance logs recorded for this date.
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayRecords.map((r) => (
                  <div key={r.id} className="p-3.5 rounded-2xl bg-[#020203] border border-zinc-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">{r.subjectName}</span>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        r.status === 'PRESENT' ? 'bg-zinc-800 text-white border border-zinc-700' :
                        r.status === 'ABSENT' ? 'bg-red-500 text-white' :
                        'bg-amber-400 text-black'
                      }`}>
                        {r.status}
                      </span>
                    </div>
                    <div className="text-[10px] text-zinc-500 font-mono">
                      Time: {r.timestamp} • Method: <span className="text-zinc-300 font-semibold">{r.verificationMethod}</span>
                    </div>
                    {r.location && (
                      <div className="text-[10px] text-zinc-500 mt-1">Location: {r.location}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};
