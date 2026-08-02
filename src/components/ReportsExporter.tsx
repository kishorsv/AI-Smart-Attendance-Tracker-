import React, { useState } from 'react';
import { User, AttendanceRecord } from '../types';
import { getAttendanceRecords, exportAttendanceCSV } from '../storage';
import { DEMO_SUBJECTS } from '../mockData';
import { FileSpreadsheet, Download, Printer, Filter, Search, Table } from 'lucide-react';

interface ReportsExporterProps {
  user: User;
}

export const ReportsExporter: React.FC<ReportsExporterProps> = ({ user }) => {
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const records = getAttendanceRecords().filter(r => user.role === 'student' ? r.studentId === user.id : true);

  const filteredRecords = records.filter(r => {
    const matchSubject = subjectFilter === 'all' || r.subjectId === subjectFilter;
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    const matchSearch = !searchQuery.trim() ||
      r.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.rollNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.subjectName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSubject && matchStatus && matchSearch;
  });

  const handleExportCSV = () => {
    exportAttendanceCSV(filteredRecords, `attendance_report_${Date.now()}.csv`);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800">
        <div>
          <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-white" /> Attendance Reports & Exporter
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Generate, filter, and export official attendance statements in CSV and PDF format
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight flex items-center gap-2 hover:bg-zinc-200 transition-colors shadow-md"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={handlePrintPDF}
            className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-semibold text-xs uppercase tracking-tight flex items-center gap-2 border border-zinc-800"
          >
            <Printer className="w-4 h-4" /> Print PDF
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search student name, roll no, subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
          />
        </div>

        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-zinc-200"
        >
          <option value="all">All Subjects</option>
          {DEMO_SUBJECTS.map(s => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-zinc-200"
        >
          <option value="all">All Statuses</option>
          <option value="PRESENT">Present</option>
          <option value="ABSENT">Absent</option>
          <option value="LATE">Late</option>
          <option value="EXCUSED">Excused</option>
        </select>
      </div>

      {/* Reports Table */}
      <div className="rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
            Filtered Log Statement ({filteredRecords.length} records)
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-[#020203] text-zinc-500 font-mono text-[10px] uppercase border-b border-zinc-800">
              <tr>
                <th className="p-3">Record ID</th>
                <th className="p-3">Student</th>
                <th className="p-3">Roll No</th>
                <th className="p-3">Subject</th>
                <th className="p-3">Date</th>
                <th className="p-3">Verification</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredRecords.slice(0, 50).map((r) => (
                <tr key={r.id} className="hover:bg-zinc-900/50 transition-colors">
                  <td className="p-3 font-mono text-zinc-500 text-[10px]">{r.id}</td>
                  <td className="p-3 font-semibold text-white">{r.studentName}</td>
                  <td className="p-3 font-mono text-zinc-400">{r.rollNo}</td>
                  <td className="p-3 text-zinc-200">{r.subjectName}</td>
                  <td className="p-3 font-mono text-zinc-400">{r.date}</td>
                  <td className="p-3 font-mono text-zinc-300">{r.verificationMethod}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                      r.status === 'PRESENT' ? 'bg-zinc-800 text-white border border-zinc-700' :
                      r.status === 'ABSENT' ? 'bg-red-500 text-white' :
                      'bg-amber-400 text-black'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
