import React, { useState, useMemo, useRef } from 'react';
import * as d3 from 'd3';
import { User, AttendanceRecord } from '../types';
import { DEMO_SUBJECTS } from '../mockData';
import {
  Grid,
  Activity,
  Flame,
  CheckCircle2,
  Calendar,
  Layers,
  Filter,
  Sparkles,
  Info,
  Clock,
  ShieldCheck,
  TrendingUp,
  Percent
} from 'lucide-react';

interface AttendanceHeatmapProps {
  records: AttendanceRecord[];
  user: User;
  onSelectDate?: (dateStr: string) => void;
  startDateRange?: string;
  endDateRange?: string;
  presetTitle?: string;
  displayMetric?: 'percentage' | 'hours';
  onMetricChange?: (metric: 'percentage' | 'hours') => void;
}

type ColorTheme = 'emerald' | 'amber' | 'indigo' | 'monochrome';

export const AttendanceHeatmap: React.FC<AttendanceHeatmapProps> = ({
  records,
  user,
  onSelectDate,
  startDateRange,
  endDateRange,
  presetTitle,
  displayMetric = 'percentage',
  onMetricChange
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [colorTheme, setColorTheme] = useState<ColorTheme>('emerald');
  const [viewMode, setViewMode] = useState<'density' | 'status'>('density');
  const [internalMetric, setInternalMetric] = useState<'percentage' | 'hours'>(displayMetric);

  // Sync internal state with prop if prop changes
  const metricMode = displayMetric ?? internalMetric;

  const handleMetricToggle = (metric: 'percentage' | 'hours') => {
    setInternalMetric(metric);
    if (onMetricChange) onMetricChange(metric);
  };

  const [hoveredCell, setHoveredCell] = useState<{
    dateStr: string;
    count: number;
    presentCount: number;
    lateCount: number;
    absentCount: number;
    subjects: string[];
    records: AttendanceRecord[];
    x: number;
    y: number;
  } | null>(null);

  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter records by subject
  const filteredRecords = useMemo(() => {
    return records.filter(r =>
      selectedSubject === 'all' ? true : r.subjectId === selectedSubject
    );
  }, [records, selectedSubject]);

  // Aggregate records by date YYYY-MM-DD
  const dateMap = useMemo(() => {
    const map: Record<string, AttendanceRecord[]> = {};
    filteredRecords.forEach(r => {
      if (!map[r.date]) map[r.date] = [];
      map[r.date].push(r);
    });
    return map;
  }, [filteredRecords]);

  // Build calendar grid dates based on range or default 365 days
  const {
    weeks,
    monthLabels,
    maxDensity,
    totalActiveDays,
    longestStreak,
    totalPresentCount,
    totalDaysInRange,
    totalHoursLogged,
    overallAttendanceRate,
    totalScheduledRecords
  } = useMemo(() => {
    const end = endDateRange ? new Date(endDateRange + 'T23:59:59') : new Date();
    const start = startDateRange ? new Date(startDateRange + 'T00:00:00') : new Date(end.getTime() - 364 * 24 * 60 * 60 * 1000);

    const rangeDaysCount = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));

    // Align start date to Sunday for week alignment
    const startAligned = new Date(start);
    startAligned.setDate(startAligned.getDate() - startAligned.getDay());

    const allDays = d3.timeDays(startAligned, d3.timeDay.offset(end, 1));

    // Group days by week (Sunday to Saturday)
    const weekList: { date: Date; dateStr: string; dayOfWeek: number; weekIndex: number }[][] = [];
    let currentWeek: { date: Date; dateStr: string; dayOfWeek: number; weekIndex: number }[] = [];
    let weekIdx = 0;

    let maxDens = 0;
    let activeDaysCount = 0;
    let presentCountTotal = 0;
    let totalHours = 0;
    let totalScheduledRecs = 0;

    // Streak calculation
    let currentStreak = 0;
    let maxStrk = 0;

    allDays.forEach(d => {
      const dateStr = d.toISOString().split('T')[0];
      const recs = dateMap[dateStr] || [];
      const presentRecs = recs.filter(r => r.status === 'PRESENT');
      const lateRecs = recs.filter(r => r.status === 'LATE');
      const presentAndLateCount = presentRecs.length + lateRecs.length;
      
      if (recs.length > maxDens) maxDens = recs.length;
      if (recs.length > 0) activeDaysCount++;
      presentCountTotal += presentAndLateCount;

      totalScheduledRecs += recs.length;
      // Calculate hours: PRESENT = 1.0 hr, LATE = 0.5 hr
      totalHours += presentRecs.length * 1.0 + lateRecs.length * 0.5;

      if (presentAndLateCount > 0) {
        currentStreak++;
        if (currentStreak > maxStrk) maxStrk = currentStreak;
      } else if (d.getDay() !== 0 && d.getDay() !== 6) {
        // Break streak only on weekdays with no attendance
        currentStreak = 0;
      }

      const item = {
        date: d,
        dateStr,
        dayOfWeek: d.getDay(),
        weekIndex: weekIdx
      };

      currentWeek.push(item);
      if (d.getDay() === 6) {
        weekList.push(currentWeek);
        currentWeek = [];
        weekIdx++;
      }
    });

    if (currentWeek.length > 0) {
      weekList.push(currentWeek);
    }

    // Month labels positioning using D3
    const months = d3.timeMonths(startAligned, end);
    const monthLbls: { name: string; weekIndex: number }[] = [];

    months.forEach(m => {
      const firstDayOfMonth = new Date(m.getFullYear(), m.getMonth(), 1);
      // Calculate week index of first day of month
      const diffDays = Math.floor((firstDayOfMonth.getTime() - startAligned.getTime()) / (1000 * 60 * 60 * 24));
      const wIdx = Math.max(0, Math.floor(diffDays / 7));
      monthLbls.push({
        name: d3.timeFormat('%b')(m),
        weekIndex: wIdx
      });
    });

    const avgRate = totalScheduledRecs > 0
      ? Math.round((presentCountTotal / totalScheduledRecs) * 1000) / 10
      : 0;

    return {
      weeks: weekList,
      monthLabels: monthLbls,
      maxDensity: Math.max(maxDens, 1),
      totalActiveDays: activeDaysCount,
      longestStreak: maxStrk,
      totalPresentCount: presentCountTotal,
      totalDaysInRange: rangeDaysCount,
      totalHoursLogged: totalHours,
      overallAttendanceRate: avgRate,
      totalScheduledRecords: totalScheduledRecs
    };
  }, [dateMap, startDateRange, endDateRange]);

  // D3 Color Scale Generator
  const getColorForCell = (count: number, presentCount: number, absentCount: number, lateCount: number = 0) => {
    if (count === 0) return '#18181b'; // zinc-900

    if (viewMode === 'status') {
      if (absentCount > 0 && presentCount === 0 && lateCount === 0) return '#ef4444'; // Red
      if (absentCount > 0 && (presentCount > 0 || lateCount > 0)) return '#f59e0b'; // Amber
      return '#10b981'; // Emerald
    }

    // Density mode based on selected metricMode ('percentage' vs 'hours')
    let ratio = 0;
    if (metricMode === 'percentage') {
      // Ratio of present/late sessions to total sessions
      const pct = (presentCount + lateCount * 0.5) / count;
      ratio = Math.min(1, Math.max(0, pct));
    } else {
      // Total hours mode: present=1.0h, late=0.5h
      const dailyHours = presentCount * 1.0 + lateCount * 0.5;
      ratio = Math.min(1, dailyHours / Math.max(maxDensity, 1));
    }

    if (colorTheme === 'emerald') {
      if (ratio <= 0.25) return '#064e3b';
      if (ratio <= 0.5) return '#047857';
      if (ratio <= 0.75) return '#10b981';
      return '#34d399';
    } else if (colorTheme === 'amber') {
      if (ratio <= 0.25) return '#78350f';
      if (ratio <= 0.5) return '#b45309';
      if (ratio <= 0.75) return '#f59e0b';
      return '#fbbf24';
    } else if (colorTheme === 'indigo') {
      if (ratio <= 0.25) return '#312e81';
      if (ratio <= 0.5) return '#4338ca';
      if (ratio <= 0.75) return '#6366f1';
      return '#818cf8';
    } else {
      if (ratio <= 0.25) return '#27272a';
      if (ratio <= 0.5) return '#52525b';
      if (ratio <= 0.75) return '#a1a1aa';
      return '#ffffff';
    }
  };

  const selectedDayRecords = selectedDay ? dateMap[selectedDay] || [] : [];

  return (
    <div className="space-y-6">
      
      {/* Top Header & Interactive Controls */}
      <div className="p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <Grid className="w-4 h-4 text-white" /> 12-Month D3 Attendance Density Heatmap
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/10 text-white border border-white/20">
                D3.JS VECTOR
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-1">
              {presetTitle ? `Filtered by ${presetTitle}: ` : 'Interactive '}52-week activity map displaying daily attendance frequency, patterns, and streaks
            </p>
          </div>

          {/* Filter, Metric & Palette Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            
            {/* Metric Mode Toggle Switch */}
            <div className="flex items-center bg-[#020203] p-1 rounded-xl border border-zinc-800 text-xs font-mono">
              <button
                onClick={() => handleMetricToggle('percentage')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  metricMode === 'percentage'
                    ? 'bg-emerald-500 text-black font-bold shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Percent className="w-3.5 h-3.5" /> Attendance %
              </button>
              <button
                onClick={() => handleMetricToggle('hours')}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                  metricMode === 'hours'
                    ? 'bg-amber-400 text-black font-bold shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Clock className="w-3.5 h-3.5" /> Total Hours
              </button>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-[#020203] p-1 rounded-xl border border-zinc-800 text-xs font-mono">
              <button
                onClick={() => setViewMode('density')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === 'density' ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Density
              </button>
              <button
                onClick={() => setViewMode('status')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === 'status' ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Status
              </button>
            </div>

            {/* Color Theme Selector */}
            <div className="flex items-center bg-[#020203] p-1 rounded-xl border border-zinc-800 gap-1 text-xs font-mono">
              <button
                onClick={() => setColorTheme('emerald')}
                className={`w-5 h-5 rounded-md bg-emerald-500 transition-all ${
                  colorTheme === 'emerald' ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                }`}
                title="Emerald Theme"
              />
              <button
                onClick={() => setColorTheme('amber')}
                className={`w-5 h-5 rounded-md bg-amber-500 transition-all ${
                  colorTheme === 'amber' ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                }`}
                title="Amber Theme"
              />
              <button
                onClick={() => setColorTheme('indigo')}
                className={`w-5 h-5 rounded-md bg-indigo-500 transition-all ${
                  colorTheme === 'indigo' ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                }`}
                title="Indigo Theme"
              />
              <button
                onClick={() => setColorTheme('monochrome')}
                className={`w-5 h-5 rounded-md bg-zinc-300 transition-all ${
                  colorTheme === 'monochrome' ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                }`}
                title="Monochrome Theme"
              />
            </div>

            {/* Subject Selector */}
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs font-medium text-zinc-200 focus:outline-none focus:border-zinc-700"
            >
              <option value="all">All Enrolled Subjects</option>
              {DEMO_SUBJECTS.map(s => (
                <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
              ))}
            </select>

          </div>
        </div>

        {/* Key Metrics Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-zinc-800/80 font-mono">
          <div className="p-3 rounded-2xl bg-[#020203] border border-zinc-800/80">
            <div className="text-[10px] text-zinc-500 uppercase tracking-widest flex items-center gap-1">
              <Calendar className="w-3 h-3 text-zinc-400" /> Active Days
            </div>
            <div className="text-base font-bold text-white mt-1">{totalActiveDays} <span className="text-[10px] text-zinc-500">/ {totalDaysInRange}</span></div>
          </div>

          <div className="p-3 rounded-2xl bg-[#020203] border border-zinc-800/80">
            <div className="text-[10px] text-zinc-500 uppercase tracking-widest flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-400" /> Active Streak
            </div>
            <div className="text-base font-bold text-amber-400 mt-1">{longestStreak} Days</div>
          </div>

          <div className="p-3 rounded-2xl bg-[#020203] border border-zinc-800/80">
            <div className="text-[10px] text-zinc-500 uppercase tracking-widest flex items-center gap-1">
              {metricMode === 'percentage' ? (
                <>
                  <Percent className="w-3 h-3 text-emerald-400" /> Overall Attendance
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3 text-amber-400" /> Total Verified Hours
                </>
              )}
            </div>
            <div className="text-base font-bold mt-1 text-emerald-400">
              {metricMode === 'percentage' ? `${overallAttendanceRate}%` : `${totalHoursLogged} Hrs`}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[#020203] border border-zinc-800/80">
            <div className="text-[10px] text-zinc-500 uppercase tracking-widest flex items-center gap-1">
              <Activity className="w-3 h-3 text-indigo-400" /> Verified Sessions
            </div>
            <div className="text-base font-bold text-indigo-400 mt-1">{totalPresentCount} Sessions</div>
          </div>
        </div>
      </div>

      {/* Main Heatmap D3 Vector Stage */}
      <div
        ref={containerRef}
        className="p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-4 overflow-x-auto relative"
      >
        <div className="min-w-[820px]">
          
          {/* Month Axis Labels */}
          <div className="flex text-[10px] font-mono text-zinc-400 mb-2 pl-8 relative h-4">
            {monthLabels.map((m, idx) => (
              <span
                key={idx}
                style={{
                  position: 'absolute',
                  left: `${m.weekIndex * 15 + 32}px`
                }}
                className="font-bold uppercase tracking-wider"
              >
                {m.name}
              </span>
            ))}
          </div>

          {/* D3 SVG Heatmap Grid */}
          <div className="flex items-start gap-2">
            
            {/* Weekday Labels Column */}
            <div className="flex flex-col justify-between text-[9px] font-mono text-zinc-500 h-[100px] py-0.5 select-none pr-1">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            {/* Weeks Columns */}
            <div className="flex gap-[3px]">
              {weeks.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-[3px]">
                  {Array.from({ length: 7 }, (_, dayIdx) => {
                    const dayItem = week.find(d => d.dayOfWeek === dayIdx);

                    if (!dayItem) {
                      return <div key={dayIdx} className="w-[12px] h-[12px]" />;
                    }

                    const recs = dateMap[dayItem.dateStr] || [];
                    const presentCount = recs.filter(r => r.status === 'PRESENT').length;
                    const lateCount = recs.filter(r => r.status === 'LATE').length;
                    const absentCount = recs.filter(r => r.status === 'ABSENT').length;

                    const cellColor = getColorForCell(recs.length, presentCount, absentCount, lateCount);
                    const isSelected = selectedDay === dayItem.dateStr;

                    return (
                      <button
                        key={dayIdx}
                        onClick={() => {
                          setSelectedDay(dayItem.dateStr);
                          if (onSelectDate) onSelectDate(dayItem.dateStr);
                        }}
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const containerRect = containerRef.current?.getBoundingClientRect();

                          const subjectsList = Array.from(new Set(recs.map(r => r.subjectName)));

                          const relX = containerRect ? rect.left - containerRect.left : rect.left;
                          const relY = containerRect ? rect.top - containerRect.top : rect.top;

                          const containerWidth = containerRect ? containerRect.width : 800;
                          const clampedX = Math.max(10, Math.min(relX - 110, containerWidth - 250));
                          const clampedY = relY > 130 ? relY - 145 : relY + 22;

                          setHoveredCell({
                            dateStr: dayItem.dateStr,
                            count: recs.length,
                            presentCount,
                            lateCount,
                            absentCount,
                            subjects: subjectsList,
                            records: recs,
                            x: clampedX,
                            y: clampedY
                          });
                        }}
                        onMouseLeave={() => setHoveredCell(null)}
                        style={{ backgroundColor: cellColor }}
                        className={`w-[12px] h-[12px] rounded-[3px] transition-all hover:scale-125 hover:z-20 border ${
                          isSelected
                            ? 'ring-2 ring-white border-white scale-125 z-10'
                            : recs.length > 0
                            ? 'border-transparent'
                            : 'border-zinc-800/80 hover:border-zinc-600'
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>

          </div>

          {/* Persistent Legend Component for Both Metric Modes */}
          <div className="mt-6 pt-5 border-t border-zinc-800/80 space-y-4">
            
            {/* Legend Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-white uppercase tracking-widest text-[11px]">
                  Heatmap Color Intensity Legend & Scale Reference
                </span>
              </div>
              <div className="text-[11px] text-zinc-400 flex items-center gap-1.5 bg-[#020203] px-3 py-1 rounded-xl border border-zinc-800">
                <span>Active Metric:</span>
                <span className={`font-bold uppercase ${metricMode === 'percentage' ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {metricMode === 'percentage' ? 'Attendance Percentage (%)' : 'Total Hours (Hrs)'}
                </span>
              </div>
            </div>

            {/* Persistent Scales Grid - Displays BOTH modes side-by-side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              
              {/* Mode 1: Attendance Percentage Scale */}
              <div
                onClick={() => handleMetricToggle('percentage')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative group ${
                  metricMode === 'percentage'
                    ? 'bg-emerald-500/10 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]'
                    : 'bg-[#020203] border-zinc-800/80 hover:border-zinc-700 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${metricMode === 'percentage' ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-600'}`} />
                    <span className="font-bold text-white text-[12px]">1. Attendance Percentage Mode</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                    metricMode === 'percentage'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                  }`}>
                    {metricMode === 'percentage' ? 'Active Display' : 'Click to Switch'}
                  </span>
                </div>

                <p className="text-[11px] text-zinc-400 mb-3 leading-relaxed">
                  Color intensity mapped to percentage of scheduled class sessions attended verified on each day.
                </p>

                {/* Swatches */}
                <div className="grid grid-cols-5 gap-1.5 text-center">
                  <div className="space-y-1">
                    <div className="h-6 rounded-md bg-[#18181b] border border-zinc-800 flex items-center justify-center text-[10px] text-zinc-500 font-bold">
                      0%
                    </div>
                    <div className="text-[9px] text-zinc-500">Off / Inactive</div>
                  </div>

                  <div className="space-y-1">
                    <div
                      className="h-6 rounded-md border border-black/20 flex items-center justify-center text-[10px] text-white/90 font-bold"
                      style={{ backgroundColor: getColorForCell(4, 1, 3, 0) }}
                    >
                      25%
                    </div>
                    <div className="text-[9px] text-zinc-400">1-25% Low</div>
                  </div>

                  <div className="space-y-1">
                    <div
                      className="h-6 rounded-md border border-black/20 flex items-center justify-center text-[10px] text-white/90 font-bold"
                      style={{ backgroundColor: getColorForCell(4, 2, 2, 0) }}
                    >
                      50%
                    </div>
                    <div className="text-[9px] text-zinc-400">26-50% Mid</div>
                  </div>

                  <div className="space-y-1">
                    <div
                      className="h-6 rounded-md border border-black/20 flex items-center justify-center text-[10px] text-white/90 font-bold"
                      style={{ backgroundColor: getColorForCell(4, 3, 1, 0) }}
                    >
                      75%
                    </div>
                    <div className="text-[9px] text-zinc-400">51-75% High</div>
                  </div>

                  <div className="space-y-1">
                    <div
                      className="h-6 rounded-md border border-black/20 flex items-center justify-center text-[10px] text-zinc-950 font-extrabold"
                      style={{ backgroundColor: getColorForCell(4, 4, 0, 0) }}
                    >
                      100%
                    </div>
                    <div className="text-[9px] text-emerald-400 font-bold">Perfect</div>
                  </div>
                </div>
              </div>

              {/* Mode 2: Total Hours Scale */}
              <div
                onClick={() => handleMetricToggle('hours')}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative group ${
                  metricMode === 'hours'
                    ? 'bg-amber-500/10 border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.1)]'
                    : 'bg-[#020203] border-zinc-800/80 hover:border-zinc-700 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${metricMode === 'hours' ? 'bg-amber-400 animate-pulse' : 'bg-zinc-600'}`} />
                    <span className="font-bold text-white text-[12px]">2. Total Class Hours Mode</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                    metricMode === 'hours'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                  }`}>
                    {metricMode === 'hours' ? 'Active Display' : 'Click to Switch'}
                  </span>
                </div>

                <p className="text-[11px] text-zinc-400 mb-3 leading-relaxed">
                  Color intensity mapped to total class hours logged (Present = 1.0h, Late = 0.5h, Absent = 0h).
                </p>

                {/* Swatches */}
                <div className="grid grid-cols-5 gap-1.5 text-center">
                  <div className="space-y-1">
                    <div className="h-6 rounded-md bg-[#18181b] border border-zinc-800 flex items-center justify-center text-[10px] text-zinc-500 font-bold">
                      0.0h
                    </div>
                    <div className="text-[9px] text-zinc-500">0 Hours</div>
                  </div>

                  <div className="space-y-1">
                    <div
                      className="h-6 rounded-md border border-black/20 flex items-center justify-center text-[10px] text-white/90 font-bold"
                      style={{ backgroundColor: getColorForCell(4, 1, 3, 0) }}
                    >
                      1.0h
                    </div>
                    <div className="text-[9px] text-zinc-400">0.5-1.0 Hr</div>
                  </div>

                  <div className="space-y-1">
                    <div
                      className="h-6 rounded-md border border-black/20 flex items-center justify-center text-[10px] text-white/90 font-bold"
                      style={{ backgroundColor: getColorForCell(4, 2, 2, 0) }}
                    >
                      2.0h
                    </div>
                    <div className="text-[9px] text-zinc-400">1.5-2.0 Hrs</div>
                  </div>

                  <div className="space-y-1">
                    <div
                      className="h-6 rounded-md border border-black/20 flex items-center justify-center text-[10px] text-white/90 font-bold"
                      style={{ backgroundColor: getColorForCell(4, 3, 1, 0) }}
                    >
                      3.0h
                    </div>
                    <div className="text-[9px] text-zinc-400">2.5-3.0 Hrs</div>
                  </div>

                  <div className="space-y-1">
                    <div
                      className="h-6 rounded-md border border-black/20 flex items-center justify-center text-[10px] text-zinc-950 font-extrabold"
                      style={{ backgroundColor: getColorForCell(4, 4, 0, 0) }}
                    >
                      4.0h+
                    </div>
                    <div className="text-[9px] text-amber-400 font-bold">Full Day</div>
                  </div>
                </div>
              </div>

            </div>

            {/* Status Breakdown Legend Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-800/60 text-[11px] font-mono text-zinc-400">
              <div className="flex flex-wrap items-center gap-4">
                <span className="text-zinc-500 font-bold uppercase text-[10px]">Session Status Keys:</span>
                
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span>Present (1.0h)</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span>Late Arrival (0.5h)</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <span>Absent (0.0h)</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                  <span>Off / Holiday</span>
                </div>
              </div>

              <div className="text-[10px] text-zinc-500 italic">
                Hover over any cell to view daily percentage, status, and precise class hours.
              </div>
            </div>

          </div>

        </div>

        {/* Floating Tooltip Popup */}
        {hoveredCell && (() => {
          const totalSessions = hoveredCell.count;
          const totalVerifiedCount = hoveredCell.presentCount + hoveredCell.lateCount;
          const attendanceRate = totalSessions > 0
            ? Math.round(((hoveredCell.presentCount + hoveredCell.lateCount * 0.5) / totalSessions) * 100)
            : 0;

          const dailyHours = hoveredCell.presentCount * 1.0 + hoveredCell.lateCount * 0.5;

          const dateObj = new Date(hoveredCell.dateStr + 'T00:00:00');
          const formattedDate = dateObj.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          });

          let statusLabel = 'No Classes / Inactive';
          let statusBadgeClass = 'bg-zinc-800/60 text-zinc-400 border-zinc-700/60';
          let percentageBadgeClass = 'bg-zinc-800 text-zinc-400 border-zinc-700';

          if (hoveredCell.count > 0) {
            if (hoveredCell.absentCount > 0 && totalVerifiedCount === 0) {
              statusLabel = 'Absent';
              statusBadgeClass = 'bg-red-500/10 text-red-400 border-red-500/30';
              percentageBadgeClass = 'bg-red-500/20 text-red-300 border-red-500/40';
            } else if (hoveredCell.absentCount > 0) {
              statusLabel = 'Partial / Mixed';
              statusBadgeClass = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
              percentageBadgeClass = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
            } else if (hoveredCell.lateCount > 0) {
              statusLabel = 'Late Arrival';
              statusBadgeClass = 'bg-amber-500/10 text-amber-300 border-amber-500/30';
              percentageBadgeClass = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
            } else {
              statusLabel = 'Verified Present';
              statusBadgeClass = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
              percentageBadgeClass = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
            }
          }

          return (
            <div
              style={{
                position: 'absolute',
                left: `${hoveredCell.x}px`,
                top: `${hoveredCell.y}px`
              }}
              className="z-50 p-3.5 rounded-2xl bg-[#020203] border border-zinc-700 shadow-[0_10px_30px_rgba(0,0,0,0.8)] pointer-events-none text-xs font-mono w-64 animate-in fade-in zoom-in-95 duration-150 space-y-2.5 backdrop-blur-md"
            >
              {/* Header: Exact Date & Metric Badge */}
              <div className="flex items-center justify-between pb-2 border-b border-zinc-800/90">
                <div>
                  <div className="font-bold text-white text-[12px]">{formattedDate}</div>
                  <div className="text-[10px] text-zinc-500">{hoveredCell.dateStr}</div>
                </div>

                {hoveredCell.count > 0 ? (
                  <div className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${percentageBadgeClass}`}>
                    {metricMode === 'percentage' ? `${attendanceRate}% Rate` : `${dailyHours} / ${hoveredCell.count} Hrs`}
                  </div>
                ) : (
                  <div className="px-2 py-0.5 rounded text-[10px] bg-zinc-800/80 text-zinc-500 border border-zinc-700">
                    Off Day
                  </div>
                )}
              </div>

              {/* Day Status Badge */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-zinc-400 uppercase tracking-wide">Daily Status:</span>
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${statusBadgeClass}`}>
                  {statusLabel}
                </span>
              </div>

              {/* Detailed Session Breakdown */}
              {hoveredCell.count === 0 ? (
                <div className="text-[10px] text-zinc-500 py-1 italic">
                  No attendance activity recorded on this date.
                </div>
              ) : (
                <div className="space-y-1.5 text-[11px] bg-zinc-900/60 p-2 rounded-xl border border-zinc-800/80">
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" /> Present / Verified:
                    </span>
                    <strong className="text-emerald-400 font-bold">{hoveredCell.presentCount} ({hoveredCell.presentCount * 1.0}h)</strong>
                  </div>

                  {hoveredCell.lateCount > 0 && (
                    <div className="flex items-center justify-between text-zinc-300">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-400" /> Late Arrivals:
                      </span>
                      <strong className="text-amber-400 font-bold">{hoveredCell.lateCount} ({hoveredCell.lateCount * 0.5}h)</strong>
                    </div>
                  )}

                  {hoveredCell.absentCount > 0 && (
                    <div className="flex items-center justify-between text-zinc-300">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-red-400" /> Absences:
                      </span>
                      <strong className="text-red-400 font-bold">{hoveredCell.absentCount}</strong>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-zinc-400 pt-1 border-t border-zinc-800/60 text-[10px]">
                    <span>Total Class Hours:</span>
                    <strong className="text-amber-400">{dailyHours} Hrs</strong>
                  </div>

                  <div className="flex items-center justify-between text-zinc-400 text-[10px]">
                    <span>Total Sessions Logged:</span>
                    <strong className="text-white">{hoveredCell.count} ({attendanceRate}%)</strong>
                  </div>
                </div>
              )}

              {hoveredCell.subjects.length > 0 && (
                <div className="text-[10px] text-zinc-400 truncate">
                  <span className="text-zinc-500 font-semibold">Subjects: </span>
                  <span className="text-zinc-300">{hoveredCell.subjects.join(', ')}</span>
                </div>
              )}
            </div>
          );
        })()}

      </div>

      {/* Selected Day Detailed Breakdown Inspector */}
      {selectedDay && (
        <div className="p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-4 animate-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-white" />
              <h3 className="text-xs font-semibold text-white uppercase tracking-widest font-mono">
                Attendance Log Records for {selectedDay}
              </h3>
            </div>
            <button
              onClick={() => setSelectedDay(null)}
              className="text-xs text-zinc-400 hover:text-white font-mono px-2.5 py-1 rounded-xl bg-[#020203] border border-zinc-800"
            >
              Close Details
            </button>
          </div>

          {selectedDayRecords.length === 0 ? (
            <div className="py-8 text-center text-zinc-500 text-xs font-mono">
              No attendance records logged for {selectedDay}.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {selectedDayRecords.map(r => (
                <div key={r.id} className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{r.subjectName}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      r.status === 'PRESENT' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                      r.status === 'ABSENT' ? 'bg-red-500/10 text-red-400 border border-red-500/30' :
                      'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    }`}>
                      {r.status}
                    </span>
                  </div>

                  <div className="text-[11px] text-zinc-400 flex items-center justify-between pt-1">
                    <span>Method: <strong className="text-white">{r.verificationMethod}</strong></span>
                    <span className="text-zinc-500">{r.timestamp.split(' ')[1] || r.timestamp}</span>
                  </div>

                  {r.location && (
                    <div className="text-[10px] text-zinc-500 pt-1 border-t border-zinc-800/60 truncate flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" /> {r.location}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
