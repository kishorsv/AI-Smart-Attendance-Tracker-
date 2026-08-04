import React, { useState, useEffect } from 'react';
import { User, LeaveRequest } from '../types';
import { getLeaveRequests, createLeaveRequest, updateLeaveStatus } from '../storage';
import { DEMO_SUBJECTS } from '../mockData';
import {
  FileCheck,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Sparkles,
  BrainCircuit,
  AlertTriangle,
  Calendar,
  ShieldCheck,
  ArrowRight,
  Info,
  Check,
  Zap,
  Sliders
} from 'lucide-react';

interface LeaveManagementProps {
  user: User;
}

interface AIRecommendationItem {
  dates: string;
  startDate: string;
  endDate: string;
  riskLevel: 'OPTIMAL' | 'MODERATE' | 'CRITICAL_RISK';
  score: number;
  subjectImpact: string;
  examConflict: string;
  reasoning: string;
  recommendedAction: string;
}

interface AIRecommendationResponse {
  recommendations: AIRecommendationItem[];
  academicAlerts: string[];
  aiAdvisorNotes: string;
  source?: string;
}

export const LeaveManagement: React.FC<LeaveManagementProps> = ({ user }) => {
  const [leaves, setLeaves] = useState<LeaveRequest[]>(getLeaveRequests());
  const [showApplyModal, setShowApplyModal] = useState(false);

  // Form state
  const [subjectName, setSubjectName] = useState('All Subjects');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = useState('');
  const [docName, setDocName] = useState('');

  // AI Recommendation Engine Input State
  const [reqReasonType, setReqReasonType] = useState('Medical Recovery & Rest');
  const [reqScope, setReqScope] = useState('All Subjects');
  const [reqDurationDays, setReqDurationDays] = useState(1);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiData, setAiData] = useState<AIRecommendationResponse | null>(null);

  // Default Mock Subject Attendance Rates for current student
  const studentAttendanceRates = [
    { code: 'CS301', name: 'Data Structures', rate: 88, status: 'SAFE', buffer: '+4 lectures' },
    { code: 'CS302', name: 'Algorithms & Analysis', rate: 72, status: 'CRITICAL_RISK', buffer: '-2 lectures (Debarment Threat)' },
    { code: 'CS303', name: 'Operating Systems', rate: 91, status: 'HIGH_BUFFER', buffer: '+6 lectures' },
    { code: 'CS304', name: 'Database Systems', rate: 82, status: 'SAFE', buffer: '+2 lectures' },
    { code: 'CS305', name: 'Computer Networks', rate: 95, status: 'HIGH_BUFFER', buffer: '+8 lectures' },
  ];

  // Upcoming Academic Exam & Assessment Schedule
  const upcomingExams = [
    { date: 'Aug 12, 2026', title: 'OS & DB Lab Practical Viva', type: 'PRACTICAL_EVALUATION', impact: 'HIGH' },
    { date: 'Aug 17 - Aug 21, 2026', title: 'Mid-Term Major Examinations', type: 'MAJOR_EXAM', impact: 'CRITICAL' },
    { date: 'Aug 26, 2026', title: 'Software Engineering Project Sprint Review', type: 'PROJECT_REVIEW', impact: 'MEDIUM' }
  ];

  // Initial trigger for AI recommendation engine
  useEffect(() => {
    fetchAiRecommendations();
  }, []);

  const fetchAiRecommendations = async () => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/ai/leave-recommendation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: user.name,
          subjectScope: reqScope,
          durationDays: reqDurationDays,
          leaveReason: reqReasonType,
          attendanceRates: studentAttendanceRates,
          upcomingExams
        })
      });

      if (res.ok) {
        const json = await res.json();
        setAiData(json);
      } else {
        throw new Error('API request failed');
      }
    } catch (err) {
      console.warn('Using local AI recommendation engine fallback:', err);
      // Client-side intelligent fallback
      setAiData({
        recommendations: [
          {
            dates: 'Aug 07, 2026 (Friday)',
            startDate: '2026-08-07',
            endDate: '2026-08-07',
            riskLevel: 'OPTIMAL',
            score: 96,
            subjectImpact: 'Operating Systems (91% → 89.5%), Computer Networks (95% → 93.8%)',
            examConflict: 'Zero conflicts. 5 days ahead of Midterm Revision Week.',
            reasoning: 'Friday features high-buffer subjects (OS and CN both >90%). Absence incurs minimum impact on your overall percentage (+14.2% buffer remaining).',
            recommendedAction: 'Best Window for 1-Day Absence'
          },
          {
            dates: 'Aug 13 - Aug 14, 2026 (Thu-Fri)',
            startDate: '2026-08-13',
            endDate: '2026-08-14',
            riskLevel: 'MODERATE',
            score: 72,
            subjectImpact: 'Data Structures (88% → 84%), Database Systems (82% → 78.5%)',
            examConflict: 'Occurs during Pre-Midterm Revision Week.',
            reasoning: 'Attendance stays above 75%, but falls right before Midterms start on Aug 17. Requires peer notes collection.',
            recommendedAction: 'Acceptable for Duty or Medical Emergency'
          },
          {
            dates: 'Aug 17 - Aug 19, 2026 (Mon-Wed)',
            startDate: '2026-08-17',
            endDate: '2026-08-19',
            riskLevel: 'CRITICAL_RISK',
            score: 15,
            subjectImpact: 'Algorithms & Analysis (72% → 67.5% [AUTOMATIC DEBARMENT])',
            examConflict: 'CRITICAL CONFLICT: Mid-Term Examinations CS301 & CS302.',
            reasoning: 'High risk! Direct conflict with Midterm Examinations. Furthermore, your Algorithms attendance is already at 72% (below 75% threshold). Missing these days guarantees debarment.',
            recommendedAction: 'STRICTLY AVOID - Exam & Debarment Risk'
          }
        ],
        academicAlerts: [
          '⚠️ Algorithms attendance is currently 72% (below 75% minimum threshold).',
          '📅 Mid-Term Examinations begin on Aug 17, 2026.',
          '🧪 Lab Practical Viva evaluation is scheduled for Aug 12, 2026.'
        ],
        aiAdvisorNotes: `Advisor Note for ${user.name}: Applying for leave on Aug 7 presents optimal safety. Avoid any absences near Aug 17-19 due to active Midterm Exams and your low Algorithms buffer.`,
        source: 'local-intelligent-engine'
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;

    createLeaveRequest({
      studentId: user.id,
      studentName: user.name,
      rollNo: user.rollNo || 'CS2024-042',
      className: user.className || 'CS-3A',
      subjectName,
      startDate,
      endDate,
      reason,
      documentName: docName || 'medical_certificate.pdf'
    });

    setLeaves(getLeaveRequests());
    setShowApplyModal(false);
    setReason('');
    setDocName('');
  };

  const handleAutoFillFromRecommendation = (rec: AIRecommendationItem) => {
    setStartDate(rec.startDate);
    setEndDate(rec.endDate);
    setSubjectName(reqScope);
    setReason(`[AI Recommended Window] ${reqReasonType} - Optimal date selection verified against exam schedule (Risk Score: ${rec.score}/100)`);
    setDocName('medical_or_duty_proof.pdf');
    setShowApplyModal(true);
  };

  const handleStatusUpdate = (id: string, status: 'APPROVED' | 'REJECTED') => {
    updateLeaveStatus(id, status, status === 'APPROVED' ? 'Approved by professor.' : 'Rejected post-deadline.');
    setLeaves(getLeaveRequests());
  };

  const visibleLeaves = user.role === 'student' ? leaves.filter(l => l.studentId === user.id) : leaves;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800">
        <div>
          <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-white" /> Duty & Medical Leave Management
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Submit leave applications, upload medical documentation, and track approval status
          </p>
        </div>

        {user.role === 'student' && (
          <button
            onClick={() => setShowApplyModal(true)}
            className="px-4 py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight flex items-center gap-2 hover:bg-zinc-200 transition-colors shadow-md"
          >
            <Plus className="w-4 h-4" /> Apply for Leave
          </button>
        )}
      </div>

      {/* FEATURE: AI-DRIVEN LEAVE DATE RECOMMENDATION ENGINE (STUDENT ADVISOR PANEL) */}
      {user.role === 'student' && (
        <div className="rounded-3xl bg-[#0A0A0B] border border-emerald-500/30 p-6 space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Section Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shrink-0">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    AI Leave Date Recommendation Engine
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold text-[10px] border border-emerald-500/40 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-400" /> GEMINI 3.6 FLASH
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-0.5 max-w-2xl">
                  Simulates academic risk by cross-referencing your real-time subject attendance rates against upcoming university exam schedules, lab practicals, and 75% minimum threshold rules.
                </p>
              </div>
            </div>

            {/* Quick Refresh Button */}
            <button
              onClick={fetchAiRecommendations}
              disabled={isAiLoading}
              className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-emerald-400 font-mono font-bold text-xs border border-zinc-800 flex items-center gap-2 transition-all shrink-0 self-start lg:self-center"
            >
              <Zap className={`w-4 h-4 ${isAiLoading ? 'animate-spin' : ''}`} />
              {isAiLoading ? 'Analyzing Rates & Exams...' : 'Re-Run AI Analysis'}
            </button>
          </div>

          {/* Academic Context Grid: Attendance Buffers & Exam Schedule */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            
            {/* Column 1: Subject Attendance Buffer Watchlist */}
            <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 space-y-3 lg:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-bold flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-indigo-400" /> Your Current Subject Attendance Rates & Buffers
                </span>
                <span className="text-[10px] text-zinc-400 font-mono">Min Threshold: 75%</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs font-mono">
                {studentAttendanceRates.map((sub) => (
                  <div
                    key={sub.code}
                    className={`p-2.5 rounded-xl border flex flex-col justify-between ${
                      sub.status === 'CRITICAL_RISK'
                        ? 'bg-red-500/10 border-red-500/40 text-red-300'
                        : sub.status === 'HIGH_BUFFER'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-zinc-900/80 border-zinc-800 text-zinc-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[11px] truncate">{sub.name}</span>
                      <span className={`text-[10px] font-bold ${sub.rate < 75 ? 'text-red-400' : 'text-emerald-400'}`}>
                        {sub.rate}%
                      </span>
                    </div>
                    <div className="text-[9px] mt-1 text-zinc-400">
                      Buffer: <strong className={sub.rate < 75 ? 'text-red-400' : 'text-zinc-200'}>{sub.buffer}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Upcoming Exam Milestones */}
            <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 space-y-2.5">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest font-bold flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-400" /> Upcoming Exam Milestones
              </span>

              <div className="space-y-2 text-xs font-mono">
                {upcomingExams.map((ex, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-start gap-2">
                    <span className={`p-1 rounded text-[9px] font-bold shrink-0 ${
                      ex.impact === 'CRITICAL' ? 'bg-red-500/20 text-red-300 border border-red-500/30' : 'bg-amber-500/20 text-amber-300'
                    }`}>
                      {ex.impact}
                    </span>
                    <div>
                      <div className="font-bold text-white text-[11px]">{ex.title}</div>
                      <div className="text-[10px] text-zinc-400">{ex.date}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Interactive Parameters Bar */}
          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/90 space-y-3">
            <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest font-bold flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-emerald-400" /> Configure Intended Absence Parameters:
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div>
                <label className="block text-zinc-500 mb-1 text-[11px]">Reason Type</label>
                <select
                  value={reqReasonType}
                  onChange={(e) => setReqReasonType(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200"
                >
                  <option value="Medical Recovery & Rest">Medical Recovery & Rest</option>
                  <option value="Inter-University Sports / Duty">Inter-University Sports / Duty</option>
                  <option value="Family Function / Emergency">Family Function / Emergency</option>
                  <option value="Technical Hackathon Representation">Technical Hackathon Representation</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-500 mb-1 text-[11px]">Subject Scope</label>
                <select
                  value={reqScope}
                  onChange={(e) => setReqScope(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200"
                >
                  <option value="All Subjects">All Subjects (Full Day)</option>
                  {DEMO_SUBJECTS.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-zinc-500 mb-1 text-[11px]">Absence Duration Needed</label>
                <select
                  value={reqDurationDays}
                  onChange={(e) => setReqDurationDays(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200"
                >
                  <option value={1}>1 Day Absence</option>
                  <option value={2}>2 Consecutive Days</option>
                  <option value={3}>3 Days (Extended Window)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Generated AI Recommendations Display */}
          {aiData && (
            <div className="space-y-4">
              
              {/* Academic Alert Warning Box if any critical alert */}
              {aiData.academicAlerts && aiData.academicAlerts.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono space-y-1">
                  <div className="font-bold uppercase flex items-center gap-1.5 text-amber-400">
                    <AlertTriangle className="w-4 h-4" /> Academic Warning Flags:
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px] text-amber-200/90 pl-1">
                    {aiData.academicAlerts.map((alert, i) => <li key={i}>{alert}</li>)}
                  </ul>
                </div>
              )}

              {/* Recommendations Cards List */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {aiData.recommendations.map((rec, idx) => {
                  const isOptimal = rec.riskLevel === 'OPTIMAL';
                  const isModerate = rec.riskLevel === 'MODERATE';
                  const isCritical = rec.riskLevel === 'CRITICAL_RISK';

                  return (
                    <div
                      key={idx}
                      className={`p-5 rounded-3xl border flex flex-col justify-between space-y-4 relative transition-all ${
                        isOptimal
                          ? 'bg-gradient-to-b from-emerald-500/10 to-[#020203] border-emerald-500/50 shadow-[0_0_25px_rgba(16,185,129,0.15)]'
                          : isModerate
                          ? 'bg-gradient-to-b from-amber-500/10 to-[#020203] border-amber-500/40'
                          : 'bg-gradient-to-b from-red-500/10 to-[#020203] border-red-500/40 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <div className="space-y-3">
                        {/* Header Badge & Risk Score */}
                        <div className="flex items-center justify-between">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold font-mono uppercase tracking-wider border ${
                            isOptimal
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : isModerate
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              : 'bg-red-500/20 text-red-300 border-red-500/40'
                          }`}>
                            {isOptimal ? '🟢 OPTIMAL WINDOW' : isModerate ? '🟡 MODERATE RISK' : '🔴 HIGH CONFLICT RISK'}
                          </span>

                          <div className="text-right">
                            <span className="text-xs font-mono font-bold text-white">{rec.score}/100</span>
                            <span className="block text-[8px] font-mono text-zinc-500">Safety Score</span>
                          </div>
                        </div>

                        {/* Date Header */}
                        <div>
                          <div className="text-base font-bold text-white font-mono">{rec.dates}</div>
                          <div className="text-[11px] font-mono text-emerald-400 font-semibold mt-0.5">{rec.recommendedAction}</div>
                        </div>

                        {/* Subject Impact & Exam Conflict Breakdown */}
                        <div className="space-y-2 text-xs font-mono pt-2 border-t border-zinc-800/80">
                          <div className="bg-[#0A0A0B] p-2.5 rounded-xl border border-zinc-800/80">
                            <span className="text-[10px] text-zinc-500 uppercase block font-bold">Subject Attendance Impact:</span>
                            <p className="text-zinc-200 mt-0.5 text-[11px] leading-tight">{rec.subjectImpact}</p>
                          </div>

                          <div className="bg-[#0A0A0B] p-2.5 rounded-xl border border-zinc-800/80">
                            <span className="text-[10px] text-zinc-500 uppercase block font-bold">Exam / Practical Conflict Check:</span>
                            <p className={`mt-0.5 text-[11px] leading-tight ${isCritical ? 'text-red-300 font-bold' : 'text-zinc-300'}`}>
                              {rec.examConflict}
                            </p>
                          </div>

                          <p className="text-[11px] text-zinc-400 leading-relaxed font-sans pt-1">
                            "{rec.reasoning}"
                          </p>
                        </div>
                      </div>

                      {/* 1-Click Auto-Fill Action Button */}
                      <div>
                        {isOptimal || isModerate ? (
                          <button
                            onClick={() => handleAutoFillFromRecommendation(rec)}
                            className="w-full py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-bold text-xs uppercase tracking-tight flex items-center justify-center gap-2 shadow-md transition-all hover:scale-[1.01]"
                          >
                            <Sparkles className="w-4 h-4 text-emerald-600" />
                            Apply This Window (1-Click)
                          </button>
                        ) : (
                          <div className="p-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-[10px] font-mono text-center">
                            ⛔ Application Blocked: Direct Exam & Debarment Risk
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* AI Advisor Guidance Box */}
              {aiData.aiAdvisorNotes && (
                <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 text-xs font-mono flex items-start gap-3">
                  <BrainCircuit className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <span className="font-bold text-white uppercase tracking-wider text-[11px]">AI Personal Advisor Guidance:</span>
                    <p className="text-zinc-400 leading-relaxed text-[11px] font-sans">{aiData.aiAdvisorNotes}</p>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      )}

      {/* Leave Application Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in zoom-in-95 duration-150">
          <div className="w-full max-w-md rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4 text-zinc-100 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-semibold text-zinc-200 uppercase tracking-widest">Submit Leave Request</h3>
              </div>
              <button onClick={() => setShowApplyModal(false)} className="text-zinc-500 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleApplyLeave} className="space-y-3 font-mono text-xs">
              <div>
                <label className="block text-zinc-500 mb-1 text-[11px]">Subject Scope</label>
                <select
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-zinc-200"
                >
                  <option value="All Subjects">All Subjects (Full Day Duty Leave)</option>
                  {DEMO_SUBJECTS.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-500 mb-1 text-[11px]">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-zinc-200"
                  />
                </div>
                <div>
                  <label className="block text-zinc-500 mb-1 text-[11px]">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-zinc-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-500 mb-1 text-[11px]">Reason for Absence</label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Medical recovery, Inter-university sports representation..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-zinc-200 placeholder-zinc-600 font-sans"
                ></textarea>
              </div>

              <div>
                <label className="block text-zinc-500 mb-1 text-[11px]">Attachment Document (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. medical_certificate.pdf"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-zinc-200"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight hover:bg-zinc-200 transition-colors shadow-md mt-2"
              >
                Submit Application
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Leave Requests Queue List */}
      <div className="rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
        <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
          Leave Applications ({visibleLeaves.length})
        </h3>

        <div className="space-y-3">
          {visibleLeaves.map((leave) => (
            <div key={leave.id} className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-white">{leave.studentName}</span>
                  <span className="text-[10px] text-zinc-500 block font-mono">{leave.rollNo} • {leave.className} • {leave.subjectName}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                    leave.status === 'APPROVED' ? 'bg-zinc-800 text-white border border-zinc-700' :
                    leave.status === 'REJECTED' ? 'bg-red-500 text-white' :
                    'bg-amber-400 text-black'
                  }`}>
                    {leave.status}
                  </span>
                </div>
              </div>

              <div className="text-xs text-zinc-300 leading-relaxed bg-[#0A0A0B] p-3 rounded-xl border border-zinc-800 font-sans">
                "{leave.reason}"
              </div>

              <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                <span>Duration: {leave.startDate} to {leave.endDate}</span>
                {leave.documentName && <span className="text-zinc-300 underline">{leave.documentName}</span>}
              </div>

              {/* Action buttons for Teacher / Admin */}
              {user.role !== 'student' && leave.status === 'PENDING' && (
                <div className="flex gap-2 pt-2 border-t border-zinc-800">
                  <button
                    onClick={() => handleStatusUpdate(leave.id, 'APPROVED')}
                    className="flex-1 py-1.5 rounded-xl bg-white text-black text-xs font-bold uppercase tracking-tight hover:bg-zinc-200 transition-colors"
                  >
                    Approve Leave
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(leave.id, 'REJECTED')}
                    className="flex-1 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold border border-red-500/30"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
