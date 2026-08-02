import React, { useState } from 'react';
import {
  GraduationCap,
  Award,
  BookOpen,
  FileCheck,
  Download,
  Search,
  Sparkles,
  ChevronRight,
  BarChart3,
  CheckCircle2,
  FileText,
  Bookmark,
  Calendar
} from 'lucide-react';
import { User } from '../types';

interface AcademicRecordsProps {
  user: User;
}

interface SubjectGrade {
  code: string;
  name: string;
  internalMarks: number;
  maxInternal: number;
  assignmentScore: number;
  externalGrade: string;
  credits: number;
}

interface StudyMaterial {
  id: string;
  title: string;
  subject: string;
  type: 'PDF' | 'DOC' | 'SLIDES';
  uploadDate: string;
  fileSize: string;
}

export const AcademicRecords: React.FC<AcademicRecordsProps> = ({ user }) => {
  const [selectedSemester, setSelectedSemester] = useState('Semester 5');
  
  const [subjects] = useState<SubjectGrade[]>([
    { code: 'CS301', name: 'Data Structures & Algorithms', internalMarks: 28, maxInternal: 30, assignmentScore: 19, externalGrade: 'A+', credits: 4 },
    { code: 'CS302', name: 'AI & Machine Learning', internalMarks: 27, maxInternal: 30, assignmentScore: 18, externalGrade: 'A', credits: 4 },
    { code: 'CS303', name: 'Database Management Systems', internalMarks: 29, maxInternal: 30, assignmentScore: 20, externalGrade: 'O', credits: 3 },
    { code: 'CS304', name: 'Computer Networks', internalMarks: 25, maxInternal: 30, assignmentScore: 17, externalGrade: 'B+', credits: 3 },
    { code: 'CS305', name: 'Software Engineering', internalMarks: 28, maxInternal: 30, assignmentScore: 19, externalGrade: 'A+', credits: 3 }
  ]);

  const [materials] = useState<StudyMaterial[]>([
    { id: 'mat-1', title: 'Module 3: Neural Networks & Backprop Lecture Slides', subject: 'CS302 AI & ML', type: 'SLIDES', uploadDate: '2026-07-20', fileSize: '14.2 MB' },
    { id: 'mat-2', title: 'Data Structures B-Trees & Graph Algorithms Manual', subject: 'CS301 DSA', type: 'PDF', uploadDate: '2026-07-15', fileSize: '8.7 MB' },
    { id: 'mat-3', title: 'DBMS Relational Algebra & SQL Cheat Sheet', subject: 'CS303 DBMS', type: 'PDF', uploadDate: '2026-07-08', fileSize: '3.1 MB' }
  ]);

  const [activeSubTab, setActiveSubTab] = useState<'marks' | 'materials' | 'hallticket'>('marks');

  // CGPA & SGPA Stats
  const sgpa = 9.12;
  const cgpa = 8.94;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
            <GraduationCap className="w-3.5 h-3.5 text-sky-400" />
            Institutional Academic Portal
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white font-mono">
            ACADEMIC RECORDS <span className="text-zinc-500">& TRANSCRIPTS</span>
          </h2>
          <p className="text-xs text-zinc-400">
            Internal evaluation scores, semester GPA records, examination hall tickets, and study resources.
          </p>
        </div>

        {/* Semester Selector */}
        <div className="flex items-center gap-2 bg-[#020203] p-1.5 rounded-2xl border border-zinc-800 shrink-0 font-mono text-xs">
          {['Semester 4', 'Semester 5'].map((sem) => (
            <button
              key={sem}
              onClick={() => setSelectedSemester(sem)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                selectedSemester === sem
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {sem}
            </button>
          ))}
        </div>
      </div>

      {/* GPA & Performance Stat Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-mono">
            <span>CURRENT SGPA</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">{sgpa} / 10.0</div>
          <div className="text-[11px] text-emerald-400">Rank #4 in Department</div>
        </div>

        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-mono">
            <span>CUMULATIVE CGPA</span>
            <BarChart3 className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">{cgpa} / 10.0</div>
          <div className="text-[11px] text-zinc-400">5 Semesters Completed</div>
        </div>

        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-zinc-500 font-mono">
            <span>CREDITS EARNED</span>
            <BookOpen className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">92 / 120</div>
          <div className="text-[11px] text-zinc-400">On Track for Graduation</div>
        </div>

        <div className="p-5 rounded-3xl bg-[#0A0A0B] border border-emerald-500/30 bg-emerald-500/5 space-y-1">
          <div className="flex items-center justify-between text-xs text-emerald-400 font-mono">
            <span>EXAM ELIGIBILITY</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-base font-bold font-mono text-white">APPROVED</div>
          <div className="text-[11px] text-emerald-400/80">Attendance & Fees Cleared</div>
        </div>
      </div>

      {/* Sub Navigation Bar */}
      <div className="flex border-b border-zinc-800 font-mono text-xs gap-6">
        <button
          onClick={() => setActiveSubTab('marks')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
            activeSubTab === 'marks'
              ? 'border-white text-white font-bold'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <BarChart3 className="w-4 h-4" /> Internal Marks & Grades
        </button>

        <button
          onClick={() => setActiveSubTab('materials')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
            activeSubTab === 'materials'
              ? 'border-white text-white font-bold'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <BookOpen className="w-4 h-4" /> Study Materials ({materials.length})
        </button>

        <button
          onClick={() => setActiveSubTab('hallticket')}
          className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
            activeSubTab === 'hallticket'
              ? 'border-white text-white font-bold'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <FileText className="w-4 h-4" /> Examination Hall Ticket
        </button>
      </div>

      {/* SUB TAB 1: MARKS TABLE */}
      {activeSubTab === 'marks' && (
        <div className="p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white font-mono">
              EVALUATION BREAKDOWN — {selectedSemester.toUpperCase()}
            </h3>
            <button
              onClick={() => alert('Transcript report downloaded to local device.')}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-300 hover:text-white transition-all flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download Transcript
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-3">CODE</th>
                  <th className="py-3 px-3">SUBJECT NAME</th>
                  <th className="py-3 px-3 text-center">INTERNAL MARKS</th>
                  <th className="py-3 px-3 text-center">ASSIGNMENTS</th>
                  <th className="py-3 px-3 text-center">GRADE</th>
                  <th className="py-3 px-3 text-right">CREDITS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {subjects.map((sub) => (
                  <tr key={sub.code} className="hover:bg-zinc-900/50 transition-colors">
                    <td className="py-3.5 px-3 text-amber-400 font-bold">{sub.code}</td>
                    <td className="py-3.5 px-3 text-white font-bold">{sub.name}</td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="font-bold text-emerald-400">{sub.internalMarks}</span> / {sub.maxInternal}
                    </td>
                    <td className="py-3.5 px-3 text-center text-zinc-300">{sub.assignmentScore} / 20</td>
                    <td className="py-3.5 px-3 text-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 font-bold">
                        {sub.externalGrade}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right text-zinc-400">{sub.credits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB TAB 2: STUDY MATERIALS */}
      {activeSubTab === 'materials' && (
        <div className="space-y-3 animate-in fade-in duration-200">
          {materials.map((mat) => (
            <div
              key={mat.id}
              className="p-4 rounded-2xl bg-[#0A0A0B] border border-zinc-800 flex items-center justify-between hover:border-zinc-700 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-amber-400">
                  <Bookmark className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white font-mono">{mat.title}</div>
                  <div className="text-[10px] text-zinc-400 font-mono mt-0.5">
                    {mat.subject} • {mat.fileSize} • Uploaded {mat.uploadDate}
                  </div>
                </div>
              </div>

              <button
                onClick={() => alert(`Downloading ${mat.title}...`)}
                className="px-4 py-2 rounded-xl bg-white text-black font-bold text-xs font-mono uppercase tracking-wider hover:bg-zinc-200 transition-colors flex items-center gap-1.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </button>
            </div>
          ))}
        </div>
      )}

      {/* SUB TAB 3: HALL TICKET */}
      {activeSubTab === 'hallticket' && (
        <div className="p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 space-y-4 animate-in fade-in duration-200 max-w-xl mx-auto text-center font-mono">
          <GraduationCap className="w-12 h-12 text-sky-400 mx-auto" />
          <div>
            <h3 className="text-lg font-bold text-white">END SEMESTER HALL TICKET #HT-2026-991</h3>
            <p className="text-xs text-zinc-400 mt-1">Verified Digital Admit Card for August 2026 Examinations.</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 text-left text-xs space-y-2">
            <div><span className="text-zinc-500">Candidate Name:</span> {user.name}</div>
            <div><span className="text-zinc-500">Student Roll No:</span> {user.rollNo || 'CS2024-042'}</div>
            <div><span className="text-zinc-500">Department:</span> {user.department || 'Computer Science'}</div>
            <div><span className="text-zinc-500">Attendance Status:</span> <span className="text-emerald-400 font-bold">84.5% (ELIGIBLE)</span></div>
            <div><span className="text-zinc-500">Fee Clearance:</span> <span className="text-emerald-400 font-bold">APPROVED</span></div>
          </div>

          <button
            onClick={() => alert('Official Hall Ticket PDF downloaded successfully.')}
            className="w-full py-3 rounded-2xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-colors shadow-lg flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" /> Download Official Hall Ticket
          </button>
        </div>
      )}

    </div>
  );
};
