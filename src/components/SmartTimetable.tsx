import React, { useState } from 'react';
import { TimetableSlot } from '../types';
import { INITIAL_TIMETABLE } from '../mockData';
import {
  CalendarDays,
  Clock,
  Sparkles,
  AlertCircle,
  Plus,
  ArrowRight,
  CheckCircle2,
  Calendar as CalendarIcon,
  RefreshCw
} from 'lucide-react';

export const SmartTimetable: React.FC = () => {
  const [selectedDay, setSelectedDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'>('Monday');
  const [timetable, setTimetable] = useState<TimetableSlot[]>(INITIAL_TIMETABLE);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [conflictDetected, setConflictDetected] = useState(false);
  const [rescheduleMessage, setRescheduleMessage] = useState<string | null>(null);

  const days: Array<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday'> = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'
  ];

  const filteredSlots = timetable.filter(s => s.day === selectedDay);

  const holidays = [
    { date: '2026-08-15', title: 'Independence Day', type: 'National Holiday' },
    { date: '2026-09-05', title: 'Teacher\'s Day Celebration', type: 'Institutional Event' },
    { date: '2026-10-02', title: 'Gandhi Jayanti', type: 'National Holiday' },
    { date: '2026-11-12', title: 'Mid-Term Examinations Start', type: 'Exam Period' }
  ];

  const handleSimulateConflictCheck = () => {
    setConflictDetected(true);
    setTimeout(() => {
      setConflictDetected(false);
      setRescheduleMessage('AI Timetable Engine: Zero room or instructor schedule conflicts detected!');
    }, 1200);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-white" /> AI Smart Timetable & Calendar Engine
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Automatic conflict detection, dynamic room allocation, and semester exam schedule planner
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSimulateConflictCheck}
            className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold border border-zinc-800 flex items-center gap-2 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${conflictDetected ? 'animate-spin text-white' : ''}`} />
            Run Conflict Audit
          </button>
          <button
            onClick={() => setShowRescheduleModal(true)}
            className="px-4 py-2.5 rounded-xl bg-white text-black text-xs font-bold uppercase tracking-tight hover:bg-zinc-200 transition-colors shadow-md"
          >
            Reschedule Class
          </button>
        </div>
      </div>

      {rescheduleMessage && (
        <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>{rescheduleMessage}</span>
          </div>
          <button onClick={() => setRescheduleMessage(null)} className="text-zinc-500 hover:text-white font-mono text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid: Days Selector & Schedule List + Exam/Holiday Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Schedule View */}
        <div className="lg:col-span-2 rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-5">
          
          {/* Day Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-zinc-800/80">
            {days.map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  selectedDay === day
                    ? 'bg-white text-black shadow-md'
                    : 'bg-[#020203] text-zinc-400 hover:text-white border border-zinc-800'
                }`}
              >
                {day}
              </button>
            ))}
          </div>

          {/* Timetable List */}
          <div className="space-y-3">
            {filteredSlots.length > 0 ? (
              filteredSlots.map((slot) => (
                <div key={slot.id} className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 flex items-center justify-between">
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white shrink-0 mt-0.5">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{slot.subjectName}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 font-mono text-zinc-400">
                          {slot.subjectCode}
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-1">
                        Instructor: <span className="text-zinc-300 font-medium">{slot.teacherName}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    <div className="text-xs font-bold text-white">{slot.time}</div>
                    <div className="text-[10px] text-zinc-500">{slot.room}</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-zinc-500 text-xs">
                No classes scheduled for {selectedDay}
              </div>
            )}
          </div>

        </div>

        {/* Holiday & Exam Calendar Sidebar */}
        <div className="lg:col-span-1 rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-white" /> Academic Calendar
            </h3>
            <span className="text-[10px] text-zinc-500 font-mono">UPCOMING</span>
          </div>

          <div className="space-y-3">
            {holidays.map((h, i) => (
              <div key={i} className="p-3.5 rounded-2xl bg-[#020203] border border-zinc-800/80 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{h.title}</span>
                  <span className={`text-[9px] px-2 py-0.5 rounded-full uppercase font-mono ${
                    h.type.includes('Exam') ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'bg-zinc-800 text-zinc-300'
                  }`}>
                    {h.type}
                  </span>
                </div>
                <div className="text-[10px] text-zinc-500 font-mono">{h.date}</div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl bg-[#0A0A0B] border border-zinc-800 shadow-2xl p-6 text-zinc-100 space-y-4">
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
              Reschedule Classroom Session
            </h3>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-500 uppercase tracking-widest text-[10px] mb-1">Subject</label>
                <select className="w-full p-2.5 rounded-xl bg-[#020203] border border-zinc-800 text-white">
                  <option>CS301: Data Structures & Algorithms</option>
                  <option>CS302: Computer Networks</option>
                  <option>CS303: Artificial Intelligence & Machine Learning</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-500 uppercase tracking-widest text-[10px] mb-1">New Target Slot</label>
                <input type="datetime-local" className="w-full p-2.5 rounded-xl bg-[#020203] border border-zinc-800 text-white font-mono text-xs" defaultValue="2026-08-01T10:00" />
              </div>

              <div>
                <label className="block text-zinc-500 uppercase tracking-widest text-[10px] mb-1">Reason for Reschedule</label>
                <textarea className="w-full p-2.5 rounded-xl bg-[#020203] border border-zinc-800 text-white text-xs" rows={2} placeholder="e.g. Guest Faculty Lecture" />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowRescheduleModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white text-xs font-semibold border border-zinc-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowRescheduleModal(false);
                  setRescheduleMessage('Class session successfully rescheduled! Automated SMS & App push alerts dispatched to students.');
                }}
                className="flex-1 py-2.5 rounded-xl bg-white text-black text-xs font-bold uppercase tracking-tight hover:bg-zinc-200 transition-colors"
              >
                Confirm Request
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
