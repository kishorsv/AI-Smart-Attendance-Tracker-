import React, { useState } from 'react';
import {
  ShieldCheck,
  Key,
  Lock,
  Smartphone,
  Laptop,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Clock,
  RefreshCw,
  Search
} from 'lucide-react';

export const SecurityAuditLogs: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'audit' | 'sessions' | 'mfa'>('audit');

  const auditLogs = [
    { id: 'LOG-8801', action: 'QR Verification Check-in', user: 'Alex Rivera (STU-101)', ip: '192.168.1.104', method: 'Dynamic QR Code', status: 'VERIFIED', timestamp: '2026-07-30 09:14:22' },
    { id: 'LOG-8802', action: 'GPS Geofence Validation', user: 'Kishan Kumar (STU-102)', ip: '192.168.1.118', method: 'GPS Proximity (15m)', status: 'VERIFIED', timestamp: '2026-07-30 09:15:01' },
    { id: 'LOG-8803', action: 'Face Recognition Scan', user: 'Elena Rostova (STU-103)', ip: '192.168.1.142', method: 'AI 3D Mesh', status: 'VERIFIED', timestamp: '2026-07-30 09:16:45' },
    { id: 'LOG-8804', action: 'Attendance Status Override', user: 'Prof. Sarah Jenkins (TCH-401)', ip: '10.0.4.12', method: 'Teacher Dashboard', status: 'AUDITED', timestamp: '2026-07-30 10:02:10' },
    { id: 'LOG-8805', action: 'Geofence Spoofing Alert', user: 'Unknown Device', ip: '185.220.101.5', method: 'GPS Mocking Detected', status: 'BLOCKED', timestamp: '2026-07-30 10:45:00' }
  ];

  const activeSessions = [
    { id: 'SESS-01', device: 'MacBook Pro (macOS 14.5)', browser: 'Chrome 126.0', ip: '192.168.1.104', location: 'Lab 3, Main Building', isCurrent: true, lastActive: 'Active Now' },
    { id: 'SESS-02', device: 'iPhone 15 Pro (iOS 17.4)', browser: 'Mobile Safari', ip: '172.20.10.2', location: 'Campus Wi-Fi Zone', isCurrent: false, lastActive: '14 minutes ago' }
  ];

  const filteredLogs = auditLogs.filter(l =>
    l.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-white" /> Enterprise Security & Tamper-Proof Audit Trail
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Real-time biometric validation logs, anti-proxy spoofing alerts, and active device sessions
          </p>
        </div>

        {/* Tab selector */}
        <div className="flex items-center gap-2 bg-[#020203] p-1.5 rounded-2xl border border-zinc-800">
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'audit' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Audit Logs
          </button>
          <button
            onClick={() => setActiveTab('sessions')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'sessions' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Active Sessions
          </button>
        </div>
      </div>

      {activeTab === 'audit' && (
        <div className="rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search audit trail by user, ID or action..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-700 font-mono"
              />
            </div>
            <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest">
              ENCRYPTED SHA-256 LEDGER
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">
                  <th className="py-3 px-4">Log ID</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Action Event</th>
                  <th className="py-3 px-4">User Identity</th>
                  <th className="py-3 px-4">Verification Method</th>
                  <th className="py-3 px-4 text-right">Security Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-xs font-mono">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-zinc-900/40 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white">{log.id}</td>
                    <td className="py-3.5 px-4 text-zinc-400">{log.timestamp}</td>
                    <td className="py-3.5 px-4 text-zinc-200 font-sans font-medium">{log.action}</td>
                    <td className="py-3.5 px-4 text-zinc-300">{log.user}</td>
                    <td className="py-3.5 px-4 text-zinc-400">{log.method}</td>
                    <td className="py-3.5 px-4 text-right">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        log.status === 'VERIFIED' ? 'bg-zinc-800 text-white border border-zinc-700' :
                        log.status === 'BLOCKED' ? 'bg-red-500/10 text-red-400 border border-red-500/30' :
                        'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

      {activeTab === 'sessions' && (
        <div className="rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">
              Active Authorized Device Connections
            </h3>
            <span className="text-[10px] text-zinc-500 font-mono">2 ACTIVE NODES</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeSessions.map((s) => (
              <div key={s.id} className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {s.device.includes('MacBook') ? <Laptop className="w-5 h-5 text-white" /> : <Smartphone className="w-5 h-5 text-white" />}
                    <div>
                      <h4 className="text-xs font-bold text-white">{s.device}</h4>
                      <div className="text-[10px] text-zinc-500 font-mono">{s.browser}</div>
                    </div>
                  </div>
                  {s.isCurrent ? (
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-mono font-bold">
                      THIS DEVICE
                    </span>
                  ) : (
                    <button className="text-[10px] text-red-400 hover:underline font-mono">
                      Revoke Access
                    </button>
                  )}
                </div>

                <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[10px] font-mono text-zinc-400">
                  <span>IP: {s.ip}</span>
                  <span>{s.location}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
