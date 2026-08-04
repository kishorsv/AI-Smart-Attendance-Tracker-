import React, { useState } from 'react';
import { User, AttendanceRecord } from '../types';
import { getAttendanceRecords } from '../storage';
import { DEMO_SUBJECTS, DEMO_COLLEGES } from '../mockData';
import { AttendanceHeatmap } from './AttendanceHeatmap';
import {
  CalendarDays,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Grid,
  Calendar as CalendarIcon,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  BookOpen,
  Building2,
  ShieldCheck,
  QrCode,
  ScanFace,
  MapPin,
  FileText,
  Layers,
  X,
  ChevronDown,
  Info,
  Check
} from 'lucide-react';

interface AttendanceCalendarProps {
  user: User;
}

export const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ user }) => {
  // Filter States
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedVerificationMethod, setSelectedVerificationMethod] = useState<string>('ALL');

  // Date Range & Semester Filter State
  const [rangePreset, setRangePreset] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // UI View States
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [calendarView, setCalendarView] = useState<'heatmap' | 'month'>('heatmap');
  const [isFilterPanelExpanded, setIsFilterPanelExpanded] = useState<boolean>(true);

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

  const departmentsList = [
    'All Departments',
    'Computer Science & Engineering',
    'Information Technology',
    'Electronics & Communication',
    'Data Science & AI',
    'Electrical Engineering'
  ];

  const handlePresetChange = (preset: string) => {
    setRangePreset(preset);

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

  const handleResetAllFilters = () => {
    setSelectedSubject('all');
    setSelectedDepartment('all');
    setSelectedStatus('ALL');
    setSelectedVerificationMethod('ALL');
    setRangePreset('all');
    setStartDate('');
    setEndDate('');
  };

  const allRecords = getAttendanceRecords().filter(r => user.role === 'student' ? r.studentId === user.id : true);

  // Filter records by subject, department, status, verification method, and date range
  const filteredRecords = allRecords.filter(r => {
    // 1. Course / Subject filter
    if (selectedSubject !== 'all' && r.subjectId !== selectedSubject) return false;

    // 2. Department filter
    const matchedSubject = DEMO_SUBJECTS.find(s => s.id === r.subjectId);
    const recordDept = matchedSubject?.department || user.department || 'Computer Science & Engineering';
    if (selectedDepartment !== 'all' && recordDept !== selectedDepartment) return false;

    // 3. Status filter (PRESENT, ABSENT, LATE, EXCUSED)
    if (selectedStatus !== 'ALL' && r.status !== selectedStatus) return false;

    // 4. Verification method filter
    if (selectedVerificationMethod !== 'ALL' && r.verificationMethod !== selectedVerificationMethod) return false;

    // 5. Date Range filter
    if (startDate && r.date < startDate) return false;
    if (endDate && r.date > endDate) return false;

    return true;
  });

  // Check if any quick filter is active
  const hasActiveFilters =
    selectedSubject !== 'all' ||
    selectedDepartment !== 'all' ||
    selectedStatus !== 'ALL' ||
    selectedVerificationMethod !== 'ALL' ||
    rangePreset !== 'all' ||
    startDate !== '' ||
    endDate !== '';

  // Calculate live statistics for filtered records
  const totalFilteredCount = filteredRecords.length;
  const filteredPresentCount = filteredRecords.filter(r => r.status === 'PRESENT').length;
  const filteredLateCount = filteredRecords.filter(r => r.status === 'LATE').length;
  const filteredAbsentCount = filteredRecords.filter(r => r.status === 'ABSENT').length;
  const filteredExcusedCount = filteredRecords.filter(r => r.status === 'EXCUSED').length;

  const filteredAttendanceRate = totalFilteredCount > 0
    ? Math.round(((filteredPresentCount + filteredLateCount * 0.5) / totalFilteredCount) * 100)
    : 0;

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
            Visual 12-month D3 density map, course filters, monthly activity logs, and daily status history
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          
          {/* View switcher: Heatmap vs Monthly Grid */}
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

          {/* Quick Toggle Filter Panel Visibility */}
          <button
            onClick={() => setIsFilterPanelExpanded(!isFilterPanelExpanded)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-mono flex items-center gap-2 transition-all ${
              hasActiveFilters
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 font-bold'
                : 'bg-[#020203] border-zinc-800 text-zinc-300 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 text-amber-400" />
            <span>Quick Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            )}
          </button>
        </div>
      </div>

      {/* QUICK FILTER PANEL FOR COURSES, DEPARTMENTS, STATUS TYPES, & VERIFICATION METHODS */}
      {isFilterPanelExpanded && (
        <div className="p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-5 shadow-xl relative overflow-hidden">
          
          {/* Panel Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Filter className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono flex items-center gap-2">
                  Analytics Quick Filters
                  {hasActiveFilters && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] border border-amber-500/30">
                      Active Filtered View
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Filter heatmap cells & calendar logs by Course, Department, Attendance Status, or Verification Method.
                </p>
              </div>
            </div>

            {/* Clear All Filters Button */}
            {hasActiveFilters && (
              <button
                onClick={handleResetAllFilters}
                className="px-3.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-amber-400 border border-zinc-800 text-xs font-mono font-bold transition-all flex items-center gap-1.5 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Clear All Filters
              </button>
            )}
          </div>

          {/* Active Filter Badges Row */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono pt-1">
              <span className="text-[10px] text-zinc-500 uppercase font-bold mr-1">Active:</span>

              {selectedSubject !== 'all' && (
                <span className="px-2.5 py-1 rounded-xl bg-zinc-800 text-white border border-zinc-700 flex items-center gap-1.5">
                  <BookOpen className="w-3 h-3 text-indigo-400" />
                  Course: {DEMO_SUBJECTS.find(s => s.id === selectedSubject)?.code}
                  <button onClick={() => setSelectedSubject('all')} className="hover:text-red-400 ml-1">✕</button>
                </span>
              )}

              {selectedDepartment !== 'all' && (
                <span className="px-2.5 py-1 rounded-xl bg-zinc-800 text-white border border-zinc-700 flex items-center gap-1.5">
                  <Building2 className="w-3 h-3 text-emerald-400" />
                  Dept: {selectedDepartment}
                  <button onClick={() => setSelectedDepartment('all')} className="hover:text-red-400 ml-1">✕</button>
                </span>
              )}

              {selectedStatus !== 'ALL' && (
                <span className={`px-2.5 py-1 rounded-xl border flex items-center gap-1.5 font-bold ${
                  selectedStatus === 'PRESENT' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                  selectedStatus === 'ABSENT' ? 'bg-red-500/20 text-red-300 border-red-500/40' :
                  selectedStatus === 'LATE' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                  'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                }`}>
                  Status: {selectedStatus === 'LATE' ? 'LATE / TARDY' : selectedStatus}
                  <button onClick={() => setSelectedStatus('ALL')} className="hover:text-red-400 ml-1">✕</button>
                </span>
              )}

              {selectedVerificationMethod !== 'ALL' && (
                <span className="px-2.5 py-1 rounded-xl bg-zinc-800 text-white border border-zinc-700 flex items-center gap-1.5">
                  <ShieldCheck className="w-3 h-3 text-amber-400" />
                  Method: {selectedVerificationMethod}
                  <button onClick={() => setSelectedVerificationMethod('ALL')} className="hover:text-red-400 ml-1">✕</button>
                </span>
              )}

              {(rangePreset !== 'all' || startDate || endDate) && (
                <span className="px-2.5 py-1 rounded-xl bg-zinc-800 text-white border border-zinc-700 flex items-center gap-1.5">
                  Range: {presetTitles[rangePreset] || `${startDate} to ${endDate}`}
                  <button onClick={() => handlePresetChange('all')} className="hover:text-red-400 ml-1">✕</button>
                </span>
              )}
            </div>
          )}

          {/* Filter Controls Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
            
            {/* Filter 1: Course / Subject */}
            <div className="space-y-1.5">
              <label className="block text-zinc-400 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" /> Course / Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="all">All Enrolled Courses</option>
                {DEMO_SUBJECTS.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.code} - {s.name} ({s.className})
                  </option>
                ))}
              </select>
            </div>

            {/* Filter 2: Department */}
            <div className="space-y-1.5">
              <label className="block text-zinc-400 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-emerald-400" /> Department
              </label>
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-zinc-200 focus:outline-none focus:border-emerald-500 transition-colors"
              >
                {departmentsList.map(dept => (
                  <option key={dept} value={dept === 'All Departments' ? 'all' : dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter 3: Attendance Status Type */}
            <div className="space-y-1.5 md:col-span-2 lg:col-span-2">
              <label className="block text-zinc-400 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" /> Attendance Status Type
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { key: 'ALL', label: 'All Statuses', color: 'bg-zinc-800 text-white' },
                  { key: 'PRESENT', label: 'Present', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
                  { key: 'ABSENT', label: 'Absent', color: 'bg-red-500/20 text-red-300 border-red-500/40' },
                  { key: 'LATE', label: 'Late / Tardy', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' },
                  { key: 'EXCUSED', label: 'Excused Leave', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' },
                ].map(item => (
                  <button
                    key={item.key}
                    onClick={() => setSelectedStatus(item.key)}
                    className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all ${
                      selectedStatus === item.key
                        ? `${item.color} border-white shadow-sm ring-1 ring-white/50 scale-[1.02]`
                        : 'bg-[#020203] text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter 4: Verification Method */}
            <div className="space-y-1.5 md:col-span-2 lg:col-span-2">
              <label className="block text-zinc-400 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> Verification Method
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { key: 'ALL', label: 'All Methods' },
                  { key: 'QR', label: 'QR Scanner' },
                  { key: 'FACE', label: 'Facial Verification' },
                  { key: 'GEOFENCE', label: 'Geofence GPS' },
                  { key: 'MANUAL', label: 'Teacher Manual' },
                ].map(m => (
                  <button
                    key={m.key}
                    onClick={() => setSelectedVerificationMethod(m.key)}
                    className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all ${
                      selectedVerificationMethod === m.key
                        ? 'bg-white text-black border-white shadow-sm scale-[1.02]'
                        : 'bg-[#020203] text-zinc-400 border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter 5: Date Range & Semester Presets */}
            <div className="space-y-1.5 md:col-span-2 lg:col-span-2">
              <label className="block text-zinc-400 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 text-amber-400" /> Semester & Date Preset
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { key: 'all', label: 'Full Year' },
                  { key: 'spring26', label: 'Spring 2026' },
                  { key: 'fall25', label: 'Fall 2025' },
                  { key: '30days', label: 'Past 30 Days' },
                  { key: '90days', label: 'Past 90 Days' },
                  { key: 'custom', label: 'Custom' },
                ].map(p => (
                  <button
                    key={p.key}
                    onClick={() => handlePresetChange(p.key)}
                    className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all ${
                      rangePreset === p.key
                        ? 'bg-amber-400 text-black border-amber-300 font-extrabold shadow-sm'
                        : 'bg-[#020203] text-zinc-400 border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Custom Date Inputs if Custom Selected */}
          {rangePreset === 'custom' && (
            <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-zinc-800/80 font-mono text-xs">
              <div className="flex items-center gap-2">
                <span className="text-zinc-500 font-bold uppercase text-[10px]">Start Date:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[#020203] border border-zinc-800 text-white focus:outline-none focus:border-zinc-600 text-xs"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-zinc-500 font-bold uppercase text-[10px]">End Date:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[#020203] border border-zinc-800 text-white focus:outline-none focus:border-zinc-600 text-xs"
                />
              </div>
            </div>
          )}

          {/* Live Filter Summary & Data Analysis Bar */}
          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/90 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 font-mono text-xs">
            
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-white text-[12px]">Filtered Analysis Summary</span>
                <p className="text-[11px] text-zinc-400">
                  Showing <strong className="text-white">{totalFilteredCount}</strong> of {allRecords.length} total attendance entries matching criteria.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center gap-2">
                <span className="text-zinc-500 uppercase text-[10px] font-bold">Filtered Rate:</span>
                <span className={`font-bold text-[13px] ${filteredAttendanceRate >= 75 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {filteredAttendanceRate}%
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-zinc-900/80 px-3 py-1.5 rounded-xl border border-zinc-800 text-[11px]">
                <span className="text-emerald-400 font-bold">● {filteredPresentCount} Present</span>
                <span className="text-zinc-600">|</span>
                <span className="text-amber-400 font-bold">● {filteredLateCount} Late</span>
                <span className="text-zinc-600">|</span>
                <span className="text-red-400 font-bold">● {filteredAbsentCount} Absent</span>
                <span className="text-zinc-600">|</span>
                <span className="text-indigo-400 font-bold">● {filteredExcusedCount} Excused</span>
              </div>
            </div>

          </div>

        </div>
      )}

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
              <div className="py-12 text-center text-zinc-500 text-xs font-mono">
                No attendance logs recorded for this date matching active filters.
              </div>
            ) : (
              <div className="space-y-3 font-mono">
                {selectedDayRecords.map((r) => (
                  <div key={r.id} className="p-3.5 rounded-2xl bg-[#020203] border border-zinc-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">{r.subjectName}</span>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        r.status === 'PRESENT' ? 'bg-zinc-800 text-white border border-zinc-700' :
                        r.status === 'ABSENT' ? 'bg-red-500 text-white' :
                        r.status === 'LATE' ? 'bg-amber-400 text-black' :
                        'bg-indigo-500 text-white'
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
