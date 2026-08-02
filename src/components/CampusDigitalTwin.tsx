import React, { useState } from 'react';
import {
  Building2,
  Users,
  Compass,
  Layers,
  Radio,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sparkles,
  Zap,
  Clock
} from 'lucide-react';

export const CampusDigitalTwin: React.FC = () => {
  const [selectedBuilding, setSelectedBuilding] = useState('eng');
  const [selectedFloor, setSelectedFloor] = useState(2);
  const [heatmapMode, setHeatmapMode] = useState<'occupancy' | 'compliance'>('occupancy');
  const [activeRoomModal, setActiveRoomModal] = useState<any | null>(null);

  const buildings = [
    { id: 'eng', name: 'Engineering Block A', code: 'ENG-A', occupancy: '84%', activeClasses: 12, emptyRooms: 4, alert: 'High Traffic' },
    { id: 'sci', name: 'Science Complex B', code: 'SCI-B', occupancy: '62%', activeClasses: 8, emptyRooms: 6, alert: 'Normal' },
    { id: 'aud', name: 'Main Academic Auditorium', code: 'AUD-1', occupancy: '95%', activeClasses: 2, emptyRooms: 0, alert: 'At Capacity' },
    { id: 'lib', name: 'Central Innovation Library', code: 'LIB-C', occupancy: '45%', activeClasses: 4, emptyRooms: 12, alert: 'Quiet Zone' }
  ];

  const roomsOnFloor = [
    { id: 'R-201', name: 'Lab 201 (AI & ML Lab)', capacity: 40, enrolled: 38, present: 36, rate: '94.7%', teacher: 'Prof. Sarah Jenkins', status: 'ONGOING', subject: 'CS303: Machine Learning' },
    { id: 'R-202', name: 'Hall 202 (Lecture Theater)', capacity: 120, enrolled: 110, present: 88, rate: '80.0%', teacher: 'Dr. Michael Chang', status: 'ONGOING', subject: 'CS301: Data Structures' },
    { id: 'R-203', name: 'Seminar Room 203', capacity: 30, enrolled: 0, present: 0, rate: 'N/A', teacher: 'None', status: 'AVAILABLE', subject: 'Study / Free Slot' },
    { id: 'R-204', name: 'Computer Network Lab', capacity: 45, enrolled: 42, present: 39, rate: '92.8%', teacher: 'Prof. Alan Vance', status: 'ONGOING', subject: 'CS302: Computer Networks' },
    { id: 'R-205', name: 'Robotics Workshop 205', capacity: 25, enrolled: 24, present: 24, rate: '100%', teacher: 'Dr. Priya Sharma', status: 'ONGOING', subject: 'ROB-101: Embedded Systems' },
    { id: 'R-206', name: 'Project Discussion Studio', capacity: 20, enrolled: 0, present: 0, rate: 'N/A', teacher: 'None', status: 'AVAILABLE', subject: 'Study / Free Slot' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <Building2 className="w-4 h-4 text-white" /> AI Campus Digital Twin & Spatial Occupancy Radar
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Real-time 3D building telemetry, classroom occupancy heatmaps, and live faculty locator
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#020203] p-1.5 rounded-2xl border border-zinc-800">
          <button
            onClick={() => setHeatmapMode('occupancy')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              heatmapMode === 'occupancy' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Occupancy Grid
          </button>
          <button
            onClick={() => setHeatmapMode('compliance')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              heatmapMode === 'compliance' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Attendance Rate Heatmap
          </button>
        </div>
      </div>

      {/* Buildings Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {buildings.map((b) => (
          <button
            key={b.id}
            onClick={() => setSelectedBuilding(b.id)}
            className={`p-5 rounded-3xl border text-left transition-all ${
              selectedBuilding === b.id
                ? 'bg-zinc-900 border-zinc-700 shadow-lg'
                : 'bg-[#0A0A0B] border-zinc-800 hover:border-zinc-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#020203] border border-zinc-800 font-mono text-zinc-400 font-bold">
                {b.code}
              </span>
              <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full ${
                b.alert === 'At Capacity' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/30' : 'bg-zinc-800 text-zinc-300'
              }`}>
                {b.alert}
              </span>
            </div>

            <div className="text-xs font-bold text-white mt-3">{b.name}</div>

            <div className="mt-4 flex items-center justify-between font-mono">
              <div className="text-2xl font-light text-white tracking-tighter">{b.occupancy}</div>
              <div className="text-right text-[10px] text-zinc-500">
                <div>{b.activeClasses} Active Sessions</div>
                <div>{b.emptyRooms} Free Rooms</div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Interactive Spatial Floor Plan */}
      <div className="rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-6">
        
        {/* Floor selector header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-white" />
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
              Floor Plan Blueprint • Floor {selectedFloor}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            {[0, 1, 2, 3].map((f) => (
              <button
                key={f}
                onClick={() => setSelectedFloor(f)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-mono transition-all ${
                  selectedFloor === f
                    ? 'bg-white text-black font-bold'
                    : 'bg-[#020203] text-zinc-400 border border-zinc-800 hover:text-white'
                }`}
              >
                {f === 0 ? 'Ground' : `Floor ${f}`}
              </button>
            ))}
          </div>
        </div>

        {/* Spatial Blueprint Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roomsOnFloor.map((room) => {
            const isOngoing = room.status === 'ONGOING';

            return (
              <div
                key={room.id}
                onClick={() => setActiveRoomModal(room)}
                className={`p-5 rounded-3xl border transition-all cursor-pointer relative overflow-hidden group ${
                  heatmapMode === 'compliance' && isOngoing
                    ? room.rate === '100%' || parseFloat(room.rate) > 90
                      ? 'bg-zinc-900 border-zinc-700'
                      : 'bg-amber-400/5 border-amber-400/30'
                    : isOngoing
                    ? 'bg-[#020203] border-zinc-800 hover:border-zinc-700'
                    : 'bg-[#020203]/40 border-zinc-800/40 opacity-70'
                }`}
              >
                {/* Status Dot */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase">{room.id}</span>
                  <span className={`text-[9px] px-2.5 py-0.5 rounded-full font-mono uppercase font-bold flex items-center gap-1 ${
                    isOngoing
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                  }`}>
                    {isOngoing && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>}
                    {room.status}
                  </span>
                </div>

                <div className="mt-3">
                  <h4 className="text-xs font-bold text-white group-hover:text-zinc-200">{room.name}</h4>
                  <p className="text-[11px] text-zinc-500 mt-1">{room.subject}</p>
                </div>

                {/* Occupancy stats */}
                <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-zinc-500 uppercase tracking-widest block">Occupancy</span>
                    <span className="text-white font-bold">{room.present} / {room.capacity}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-widest block">Attendance Rate</span>
                    <span className="text-white font-bold">{room.rate}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Room Inspector Modal */}
      {activeRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl bg-[#0A0A0B] border border-zinc-800 shadow-2xl p-6 text-zinc-100 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase">{activeRoomModal.id}</span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-zinc-800 text-white font-mono uppercase font-bold">
                {activeRoomModal.status}
              </span>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white">{activeRoomModal.name}</h3>
              <p className="text-xs text-zinc-400 mt-1">{activeRoomModal.subject}</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-zinc-400">
                <span>Instructor:</span>
                <span className="text-white font-semibold">{activeRoomModal.teacher}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Live Present Students:</span>
                <span className="text-white font-semibold">{activeRoomModal.present}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Max Room Capacity:</span>
                <span className="text-white font-semibold">{activeRoomModal.capacity}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Attendance Ratio:</span>
                <span className="text-emerald-400 font-semibold">{activeRoomModal.rate}</span>
              </div>
            </div>

            <button
              onClick={() => setActiveRoomModal(null)}
              className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight hover:bg-zinc-200 transition-colors"
            >
              Close Room Inspector
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
