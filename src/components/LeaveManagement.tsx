import React, { useState } from 'react';
import { User, LeaveRequest } from '../types';
import { getLeaveRequests, createLeaveRequest, updateLeaveStatus } from '../storage';
import { DEMO_SUBJECTS } from '../mockData';
import { FileCheck, Plus, CheckCircle2, XCircle, Clock, FileText, Send } from 'lucide-react';

interface LeaveManagementProps {
  user: User;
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
      documentName: docName || 'medical_proof.pdf'
    });

    setLeaves(getLeaveRequests());
    setShowApplyModal(false);
    setReason('');
    setDocName('');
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

      {/* Leave Application Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4 text-zinc-100">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">New Leave Request</h3>
              <button onClick={() => setShowApplyModal(false)} className="text-zinc-500 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleApplyLeave} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-500 mb-1">Subject Scope</label>
                <select
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-zinc-200"
                >
                  <option value="All Subjects">All Subjects (Full Day Duty Leave)</option>
                  {DEMO_SUBJECTS.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-500 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-zinc-200"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-500 mb-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-zinc-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-500 mb-1">Reason for Absence</label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Acute illness, Inter-university sports representation..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-zinc-200 placeholder-zinc-600"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs text-zinc-500 mb-1">Attachment Document (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. medical_certificate.pdf"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-zinc-200"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight hover:bg-zinc-200 transition-colors"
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

              <div className="text-xs text-zinc-300 leading-relaxed bg-[#0A0A0B] p-3 rounded-xl border border-zinc-800">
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
