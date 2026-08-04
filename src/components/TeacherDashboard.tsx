import React, { useState, useEffect } from 'react';
import { User, AttendanceStatus, AttendanceRecord, LeaveRequest } from '../types';
import { DEMO_USERS, DEMO_SUBJECTS } from '../mockData';
import {
  getAttendanceRecords,
  batchSaveAttendance,
  getLeaveRequests,
  updateLeaveStatus,
  bulkUpdateLeaveStatus,
  saveAttendanceRecord
} from '../storage';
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
  Users,
  Check,
  ShieldCheck,
  Filter,
  FileText,
  Layers,
  Inbox,
  ThumbsUp,
  ThumbsDown,
  SlidersHorizontal
} from 'lucide-react';

interface TeacherDashboardProps {
  user: User;
  onOpenQrModal: () => void;
  onOpenAiSummaryModal: () => void;
}

interface PendingClaimItem {
  id: string;
  type: 'LEAVE' | 'CHECKIN_CLAIM' | 'GEOFENCE_OVERRIDE';
  studentId: string;
  studentName: string;
  rollNo: string;
  className: string;
  subjectName: string;
  date: string;
  timeSubmitted: string;
  reason: string;
  documentName?: string;
  requestedStatus: AttendanceStatus;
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

  // Bulk Selection state for Live Class Sheet
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);

  // Pending Claims & Requests Queue State
  const [pendingClaims, setPendingClaims] = useState<PendingClaimItem[]>(() => {
    const leaveReqs = getLeaveRequests().filter(l => l.status === 'PENDING');
    
    // Convert leave requests to pending claims
    const convertedLeaves: PendingClaimItem[] = leaveReqs.map(l => ({
      id: l.id,
      type: 'LEAVE',
      studentId: l.studentId,
      studentName: l.studentName,
      rollNo: l.rollNo,
      className: l.className,
      subjectName: l.subjectName,
      date: `${l.startDate} to ${l.endDate}`,
      timeSubmitted: l.submittedAt,
      reason: l.reason,
      documentName: l.documentName,
      requestedStatus: 'EXCUSED'
    }));

    // Additional mock pending student claims (e.g., GPS lag checkin, QR timeout)
    const extraClaims: PendingClaimItem[] = [
      {
        id: 'claim_201',
        type: 'CHECKIN_CLAIM',
        studentId: 'usr_student_2',
        studentName: 'Maya Lin',
        rollNo: 'CS2024-019',
        className: 'CS-3A',
        subjectName: selectedSubject.name,
        date: new Date().toISOString().split('T')[0],
        timeSubmitted: '10 mins ago',
        reason: 'Network delay during QR scanner check-in. Room 304 WiFi dropped.',
        requestedStatus: 'PRESENT'
      },
      {
        id: 'claim_202',
        type: 'GEOFENCE_OVERRIDE',
        studentId: 'usr_student_4',
        studentName: 'Sophia Rodriguez',
        rollNo: 'CS2024-088',
        className: 'CS-3A',
        subjectName: selectedSubject.name,
        date: new Date().toISOString().split('T')[0],
        timeSubmitted: '25 mins ago',
        reason: 'Lab GPS drift offset by 15m (Inside Hall 304). Verification retry requested.',
        requestedStatus: 'PRESENT'
      }
    ];

    return [...convertedLeaves, ...extraClaims];
  });

  // Bulk Selection state for Pending Claims Queue
  const [selectedClaimIds, setSelectedClaimIds] = useState<string[]>([]);

  // Filter state for Pending Queue
  const [claimFilter, setClaimFilter] = useState<'ALL' | 'LEAVE' | 'CHECKIN_CLAIM'>('ALL');

  // Feedback Notifications
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [bulkNotification, setBulkNotification] = useState<{ type: 'success' | 'info'; message: string } | null>(null);

  const triggerNotification = (message: string, type: 'success' | 'info' = 'success') => {
    setBulkNotification({ type, message });
    setTimeout(() => setBulkNotification(null), 4000);
  };

  // --- Student Attendance Sheet Handlers ---
  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendanceMap(prev => ({ ...prev, [studentId]: status }));
  };

  const handleToggleSelectStudent = (studentId: string) => {
    setSelectedStudentIds(prev =>
      prev.includes(studentId) ? prev.filter(id => id !== studentId) : [...prev, studentId]
    );
  };

  const handleSelectAllStudents = () => {
    if (selectedStudentIds.length === classStudents.length) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(classStudents.map(s => s.id));
    }
  };

  // Bulk set status for selected students
  const handleBulkApplyStatus = (status: AttendanceStatus) => {
    if (selectedStudentIds.length === 0) return;

    setAttendanceMap(prev => {
      const updated = { ...prev };
      selectedStudentIds.forEach(id => {
        updated[id] = status;
      });
      return updated;
    });

    triggerNotification(
      `Updated attendance status to '${status}' for ${selectedStudentIds.length} selected student(s).`
    );
  };

  // Bulk Mark All Present
  const handleBulkMarkAllPresent = () => {
    const updated: Record<string, AttendanceStatus> = {};
    classStudents.forEach(s => {
      updated[s.id] = 'PRESENT';
    });
    setAttendanceMap(updated);
    setSelectedStudentIds([]);
    triggerNotification(`Bulk marked all ${classStudents.length} students as PRESENT.`);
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

  // --- Pending Claims Queue Bulk Handlers ---
  const filteredClaims = pendingClaims.filter(c => {
    if (claimFilter === 'ALL') return true;
    if (claimFilter === 'LEAVE') return c.type === 'LEAVE';
    if (claimFilter === 'CHECKIN_CLAIM') return c.type === 'CHECKIN_CLAIM' || c.type === 'GEOFENCE_OVERRIDE';
    return true;
  });

  const handleToggleSelectClaim = (claimId: string) => {
    setSelectedClaimIds(prev =>
      prev.includes(claimId) ? prev.filter(id => id !== claimId) : [...prev, claimId]
    );
  };

  const handleSelectAllClaims = () => {
    if (selectedClaimIds.length === filteredClaims.length) {
      setSelectedClaimIds([]);
    } else {
      setSelectedClaimIds(filteredClaims.map(c => c.id));
    }
  };

  // Single Claim Approval
  const handleApproveSingleClaim = (claim: PendingClaimItem) => {
    executeApproveClaims([claim]);
  };

  // Bulk Approve Selected Claims
  const handleBulkApproveSelectedClaims = () => {
    const claimsToApprove = pendingClaims.filter(c => selectedClaimIds.includes(c.id));
    if (claimsToApprove.length === 0) return;
    executeApproveClaims(claimsToApprove);
  };

  // Bulk Approve ALL Pending Claims
  const handleBulkApproveAllClaims = () => {
    if (pendingClaims.length === 0) return;
    executeApproveClaims(pendingClaims);
  };

  // Bulk Reject Selected Claims
  const handleBulkRejectSelectedClaims = () => {
    if (selectedClaimIds.length === 0) return;
    
    // Filter out rejected items from queue
    const rejectedLeaveIds = pendingClaims
      .filter(c => selectedClaimIds.includes(c.id) && c.type === 'LEAVE')
      .map(c => c.id);

    if (rejectedLeaveIds.length > 0) {
      bulkUpdateLeaveStatus(rejectedLeaveIds, 'REJECTED', 'Rejected during teacher bulk review');
    }

    const remaining = pendingClaims.filter(c => !selectedClaimIds.includes(c.id));
    setPendingClaims(remaining);
    setSelectedClaimIds([]);

    triggerNotification(
      `Bulk rejected ${selectedClaimIds.length} pending claim(s).`,
      'info'
    );
  };

  // Helper executing approval & saving approved attendance records
  const executeApproveClaims = (itemsToApprove: PendingClaimItem[]) => {
    const idsToApprove = itemsToApprove.map(c => c.id);

    // 1. Update Leave Requests in storage if any
    const leaveIds = itemsToApprove.filter(c => c.type === 'LEAVE').map(c => c.id);
    if (leaveIds.length > 0) {
      bulkUpdateLeaveStatus(leaveIds, 'APPROVED', 'Approved by course instructor via bulk approval');
    }

    // 2. Create verified attendance records for students with requested status
    itemsToApprove.forEach(claim => {
      saveAttendanceRecord({
        studentId: claim.studentId,
        studentName: claim.studentName,
        rollNo: claim.rollNo,
        classId: 'cls_cs3a',
        className: claim.className,
        subjectId: selectedSubject.id,
        subjectName: claim.subjectName || selectedSubject.name,
        date: new Date().toISOString().split('T')[0],
        status: claim.requestedStatus,
        verificationMethod: 'MANUAL',
        remarks: `Bulk Approved: ${claim.reason}`
      });

      // Update active grid map if student is in current sheet
      setAttendanceMap(prev => ({
        ...prev,
        [claim.studentId]: claim.requestedStatus
      }));
    });

    // 3. Clear approved items from state queue
    const remaining = pendingClaims.filter(c => !idsToApprove.includes(c.id));
    setPendingClaims(remaining);
    setSelectedClaimIds(prev => prev.filter(id => !idsToApprove.includes(id)));

    triggerNotification(
      `Successfully bulk approved ${itemsToApprove.length} pending attendance entry/entries!`
    );
  };

  const presentCount = Object.values(attendanceMap).filter(s => s === 'PRESENT').length;
  const absentCount = Object.values(attendanceMap).filter(s => s === 'ABSENT').length;
  const lateCount = Object.values(attendanceMap).filter(s => s === 'LATE').length;

  return (
    <div className="space-y-6">
      
      {/* Top Notification Banner */}
      {bulkNotification && (
        <div className={`p-4 rounded-2xl border text-xs font-mono flex items-center justify-between shadow-xl animate-in fade-in slide-in-from-top-2 duration-200 ${
          bulkNotification.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
            : 'bg-zinc-800 border-zinc-700 text-zinc-200'
        }`}>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-semibold">{bulkNotification.message}</span>
          </div>
          <button
            onClick={() => setBulkNotification(null)}
            className="text-zinc-400 hover:text-white text-xs underline"
          >
            Dismiss
          </button>
        </div>
      )}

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
          <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Pending Approvals</div>
          <div className="text-4xl font-light tracking-tighter font-mono text-amber-400 mt-2 flex items-center justify-between">
            <span>{pendingClaims.length}</span>
            {pendingClaims.length > 0 && (
              <span className="text-[10px] font-sans font-bold px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Action Req.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* FEATURE 1: PENDING ATTENDANCE APPROVALS & CLAIMS QUEUE (BULK APPROVE CENTER) */}
      <div className="rounded-3xl bg-[#0A0A0B] border border-amber-500/30 p-6 space-y-4 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header & Bulk Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
                <Inbox className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  Pending Attendance Approvals & Claims Queue
                  {pendingClaims.length > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-black font-extrabold text-[10px]">
                      {pendingClaims.length} PENDING
                    </span>
                  )}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Review student leave requests and manual attendance verification claims. Select multiple items to bulk approve in one action.
                </p>
              </div>
            </div>
          </div>

          {/* Master Bulk Action Controls for Pending Queue */}
          <div className="flex flex-wrap items-center gap-2.5">
            {pendingClaims.length > 0 && (
              <>
                <button
                  onClick={handleBulkApproveAllClaims}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  title="Approve all pending items in the queue with 1-click"
                >
                  <ThumbsUp className="w-4 h-4 fill-black" />
                  Bulk Approve All ({pendingClaims.length})
                </button>

                {selectedClaimIds.length > 0 && (
                  <>
                    <button
                      onClick={handleBulkApproveSelectedClaims}
                      className="px-4 py-2 rounded-xl bg-emerald-400 text-black font-bold text-xs uppercase tracking-tight flex items-center gap-1.5 hover:bg-emerald-300 transition-colors shadow-md"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve Selected ({selectedClaimIds.length})
                    </button>

                    <button
                      onClick={handleBulkRejectSelectedClaims}
                      className="px-3.5 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 font-semibold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <ThumbsDown className="w-4 h-4" />
                      Reject Selected ({selectedClaimIds.length})
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* Filter Tabs for Queue */}
        <div className="flex items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-2 bg-[#020203] p-1 rounded-xl border border-zinc-800">
            <button
              onClick={() => setClaimFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                claimFilter === 'ALL'
                  ? 'bg-zinc-800 text-white font-bold'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              All Claims ({pendingClaims.length})
            </button>
            <button
              onClick={() => setClaimFilter('LEAVE')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                claimFilter === 'LEAVE'
                  ? 'bg-zinc-800 text-white font-bold'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Leaves
            </button>
            <button
              onClick={() => setClaimFilter('CHECKIN_CLAIM')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                claimFilter === 'CHECKIN_CLAIM'
                  ? 'bg-zinc-800 text-white font-bold'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              QR & GPS Appeals
            </button>
          </div>

          {filteredClaims.length > 0 && (
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-300 hover:text-white">
                <input
                  type="checkbox"
                  checked={selectedClaimIds.length === filteredClaims.length && filteredClaims.length > 0}
                  onChange={handleSelectAllClaims}
                  className="w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-emerald-500 focus:ring-emerald-500"
                />
                <span className="font-semibold">
                  {selectedClaimIds.length === filteredClaims.length ? 'Deselect All' : 'Select All Filtered'}
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Queue Items Table / Cards */}
        {filteredClaims.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#020203] border border-zinc-800 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto opacity-80" />
            <div className="text-sm font-bold text-white">Queue Clear - No Pending Approvals</div>
            <p className="text-xs text-zinc-500 max-w-md mx-auto">
              All student leave requests and verification claims for {selectedSubject.className} have been approved and reconciled.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredClaims.map((claim) => {
              const isSelected = selectedClaimIds.includes(claim.id);

              return (
                <div
                  key={claim.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-emerald-500/10 border-emerald-500/50 shadow-md'
                      : 'bg-[#020203] border-zinc-800/80 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {/* Checkbox for Bulk Selection */}
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelectClaim(claim.id)}
                      className="w-4 h-4 mt-1 rounded bg-zinc-900 border-zinc-700 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                    />

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-white text-xs">{claim.studentName}</span>
                        <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                          {claim.rollNo}
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                          claim.type === 'LEAVE'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                        }`}>
                          {claim.type === 'LEAVE' ? 'Duty / Medical Leave' : 'Check-In Verification Appeal'}
                        </span>
                      </div>

                      <p className="text-xs text-zinc-300 leading-relaxed font-sans">{claim.reason}</p>

                      <div className="flex flex-wrap items-center gap-3 text-[10px] text-zinc-500 font-mono pt-0.5">
                        <span className="flex items-center gap-1 text-zinc-400">
                          <Clock className="w-3 h-3 text-amber-400" /> Date: {claim.date}
                        </span>
                        <span>• Submitted: {claim.timeSubmitted}</span>
                        {claim.documentName && (
                          <span className="text-emerald-400 flex items-center gap-1 underline">
                            <FileText className="w-3 h-3" /> {claim.documentName}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Single Item Quick Approve Button */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      onClick={() => handleApproveSingleClaim(claim)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center gap-1.5 shadow-md transition-all"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" /> Approve
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FEATURE 2: INTERACTIVE CLASS ATTENDANCE SHEET WITH BULK SELECTION & MARKING */}
      <div className="rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
        
        {/* Header & Main Save Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-zinc-800/80">
          <div>
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-white" /> Class Attendance Sheet ({selectedSubject.className})
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Select multiple students or use quick bulk controls to set attendance status across the class.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Quick Bulk Mark All Present Button */}
            <button
              onClick={handleBulkMarkAllPresent}
              className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-emerald-400 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 border border-zinc-800 transition-colors"
              title="Mark all students in class as PRESENT in one click"
            >
              <ThumbsUp className="w-3.5 h-3.5" /> Bulk Mark All Present
            </button>

            <button
              onClick={handleSaveAttendance}
              className="px-5 py-2 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight flex items-center gap-2 transition-all hover:bg-zinc-200 shadow-md"
            >
              <Save className="w-4 h-4" />
              {savedFeedback ? 'Records Saved!' : 'Save Sheet'}
            </button>
          </div>
        </div>

        {savedFeedback && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Successfully recorded attendance for {classStudents.length} students into institutional database.
          </div>
        )}

        {/* FLOATING / STICKY BULK ACTION BAR FOR SELECTED STUDENTS */}
        {selectedStudentIds.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-zinc-900 via-[#0A0A0B] to-zinc-900 border border-emerald-500/40 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-3 text-xs font-mono animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-bold text-white">
                {selectedStudentIds.length} / {classStudents.length} Students Selected:
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest mr-1">Apply Bulk Status:</span>

              <button
                onClick={() => handleBulkApplyStatus('PRESENT')}
                className="px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-bold text-[11px] flex items-center gap-1 hover:bg-emerald-400 transition-colors shadow-sm"
              >
                <Check className="w-3.5 h-3.5" /> Approve Present
              </button>

              <button
                onClick={() => handleBulkApplyStatus('LATE')}
                className="px-3 py-1.5 rounded-lg bg-amber-400 text-black font-bold text-[11px] flex items-center gap-1 hover:bg-amber-300 transition-colors shadow-sm"
              >
                <Clock className="w-3.5 h-3.5" /> Set Late
              </button>

              <button
                onClick={() => handleBulkApplyStatus('EXCUSED')}
                className="px-3 py-1.5 rounded-lg bg-indigo-500 text-white font-bold text-[11px] flex items-center gap-1 hover:bg-indigo-400 transition-colors shadow-sm"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Set Excused
              </button>

              <button
                onClick={() => handleBulkApplyStatus('ABSENT')}
                className="px-3 py-1.5 rounded-lg bg-red-500 text-white font-bold text-[11px] flex items-center gap-1 hover:bg-red-400 transition-colors shadow-sm"
              >
                <XCircle className="w-3.5 h-3.5" /> Set Absent
              </button>

              <button
                onClick={() => setSelectedStudentIds([])}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white text-[10px] underline ml-2"
              >
                Clear Selection
              </button>
            </div>
          </div>
        )}

        {/* Student Table with Checkboxes */}
        <div className="overflow-x-auto rounded-2xl border border-zinc-800/80">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-[#020203] text-zinc-500 font-mono text-[10px] uppercase tracking-widest border-b border-zinc-800">
              <tr>
                <th className="p-3.5 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={selectedStudentIds.length === classStudents.length && classStudents.length > 0}
                    onChange={handleSelectAllStudents}
                    className="w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                    title="Select / Deselect all students for bulk action"
                  />
                </th>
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
                const isSelected = selectedStudentIds.includes(s.id);

                return (
                  <tr
                    key={s.id}
                    className={`transition-colors ${
                      isSelected
                        ? 'bg-emerald-500/5 hover:bg-emerald-500/10'
                        : 'hover:bg-zinc-800/30'
                    }`}
                  >
                    <td className="p-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelectStudent(s.id)}
                        className="w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                      />
                    </td>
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
