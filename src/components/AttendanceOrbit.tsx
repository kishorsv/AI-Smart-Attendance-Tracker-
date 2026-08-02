import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { subscribeAttendanceSync, broadcastAttendanceEvent, WsSyncMessage } from '../websocket';
import {
  Globe,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Sliders,
  CheckCircle2,
  Calendar,
  Layers,
  Radio,
  Wifi,
  Zap,
  Activity,
  UserCheck,
  Send,
  Bell
} from 'lucide-react';

interface AttendanceOrbitProps {
  user: User;
}

interface LiveWsEvent {
  id: string;
  studentName: string;
  subjectCode: string;
  subjectName: string;
  verificationMethod: string;
  timestamp: string;
}

export const AttendanceOrbit: React.FC<AttendanceOrbitProps> = ({ user }) => {
  const [timelineDay, setTimelineDay] = useState(60); // 1 to 90
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);

  // Real-Time WebSocket Sync State
  const [wsConnected, setWsConnected] = useState<boolean>(true);
  const [onlineClients, setOnlineClients] = useState<number>(1);
  const [pulsingSubject, setPulsingSubject] = useState<string | null>(null);
  const [latestToast, setLatestToast] = useState<LiveWsEvent | null>(null);
  const [liveEventFeed, setLiveEventFeed] = useState<LiveWsEvent[]>([
    {
      id: 'ws_init_1',
      studentName: 'Sarah Chen',
      subjectCode: 'CS301',
      subjectName: 'Data Structures',
      verificationMethod: 'QR',
      timestamp: 'Just now'
    },
    {
      id: 'ws_init_2',
      studentName: 'Marcus Vance',
      subjectCode: 'CS303',
      subjectName: 'AI & Machine Learning',
      verificationMethod: 'FACE',
      timestamp: '2 mins ago'
    }
  ]);

  // Dynamic Base Rates updated in real-time via WebSocket
  const [subjectBaseRates, setSubjectBaseRates] = useState<Record<string, number>>({
    CS301: 92,
    CS302: 85,
    CS303: 96,
    CS304: 74,
    CS305: 90
  });

  const subjects = [
    { code: 'CS301', name: 'Data Structures', baseRate: subjectBaseRates.CS301, distance: 90, color: 'border-zinc-300 text-white bg-zinc-900', size: 'w-12 h-12' },
    { code: 'CS302', name: 'Computer Networks', baseRate: subjectBaseRates.CS302, distance: 140, color: 'border-zinc-400 text-white bg-zinc-900', size: 'w-10 h-10' },
    { code: 'CS303', name: 'AI & Machine Learning', baseRate: subjectBaseRates.CS303, distance: 190, color: 'border-white text-black bg-white', size: 'w-14 h-14' },
    { code: 'CS304', name: 'Operating Systems', baseRate: subjectBaseRates.CS304, distance: 240, color: 'border-amber-400/80 text-amber-400 bg-amber-400/10', size: 'w-9 h-9' },
    { code: 'CS305', name: 'Web Engineering', baseRate: subjectBaseRates.CS305, distance: 280, color: 'border-zinc-300 text-white bg-zinc-900', size: 'w-11 h-11' }
  ];

  // Subscribe to WebSocket Real-Time Events
  useEffect(() => {
    const unsubscribe = subscribeAttendanceSync((msg: WsSyncMessage) => {
      if (msg.type === 'INIT') {
        setWsConnected(true);
        if (msg.onlineCount) setOnlineClients(msg.onlineCount);
      } else if (msg.type === 'PRESENCE_UPDATE') {
        if (msg.onlineCount) setOnlineClients(msg.onlineCount);
        setWsConnected(true);
      } else if (msg.type === 'ATTENDANCE_UPDATED' && msg.data) {
        const data = msg.data;
        const studentName = data.studentName || 'Student';
        const rawSubName = data.subjectName || 'Data Structures';
        
        // Map subject name to subject code
        let targetCode = 'CS301';
        if (rawSubName.toLowerCase().includes('network') || rawSubName.includes('302')) targetCode = 'CS302';
        else if (rawSubName.toLowerCase().includes('ai') || rawSubName.toLowerCase().includes('machine') || rawSubName.includes('303')) targetCode = 'CS303';
        else if (rawSubName.toLowerCase().includes('operating') || rawSubName.includes('304')) targetCode = 'CS304';
        else if (rawSubName.toLowerCase().includes('web') || rawSubName.includes('305')) targetCode = 'CS305';

        const method = data.verificationMethod || 'QR';
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        // Update rate for subject dynamically
        setSubjectBaseRates(prev => ({
          ...prev,
          [targetCode]: Math.min(100, (prev[targetCode] || 85) + 1)
        }));

        // Pulse planet orbit visually
        setPulsingSubject(targetCode);
        setTimeout(() => setPulsingSubject(null), 3500);

        const newEvt: LiveWsEvent = {
          id: `evt_${Date.now()}`,
          studentName,
          subjectCode: targetCode,
          subjectName: rawSubName,
          verificationMethod: method,
          timestamp: nowStr
        };

        setLatestToast(newEvt);
        setLiveEventFeed(prev => [newEvt, ...prev.slice(0, 7)]);

        // Auto dismiss toast after 4s
        setTimeout(() => {
          setLatestToast(prev => (prev?.id === newEvt.id ? null : prev));
        }, 4000);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Time machine replay player
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setTimelineDay((prev) => {
          if (prev >= 90) {
            setIsPlaying(false);
            return 90;
          }
          return prev + 1;
        });
      }, 200);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Calculate dynamic rate based on timeline position
  const getDynamicRate = (baseRate: number) => {
    const factor = Math.sin(timelineDay / 15) * 5;
    const computed = Math.min(100, Math.max(50, Math.round(baseRate + factor)));
    return computed;
  };

  const getStoryText = () => {
    if (timelineDay <= 20) {
      return 'Semester Kickoff: Exceptional early streak with 100% attendance across all introductory lectures.';
    } else if (timelineDay <= 45) {
      return 'Mid-Semester Phase: CS304 Operating Systems experienced slight absenteeism during lab assignments.';
    } else if (timelineDay <= 75) {
      return 'Intervention & Recovery: Activated GPS Geofence and AI predictive alerts to boost compliance back above target.';
    } else {
      return 'Final Semester Sprint: Projected end-of-term attendance safe at 91.4% with zero risk of exam bar.';
    }
  };

  // Helper to trigger a manual real-time WebSocket attendance test event
  const handleSimulateWsMark = async (subjectCode: string, subjectName: string) => {
    const demoNames = ['Alex Vance', 'Elena Rostova', 'Jordan Taylor', 'Devon Wright', 'Priya Sharma'];
    const randomName = demoNames[Math.floor(Math.random() * demoNames.length)];
    const methods: ('QR' | 'FACE' | 'GPS')[] = ['QR', 'FACE', 'GPS'];
    const randomMethod = methods[Math.floor(Math.random() * methods.length)];

    await broadcastAttendanceEvent({
      studentId: user.id,
      studentName: randomName,
      subjectId: `sub_${subjectCode.toLowerCase()}`,
      subjectName,
      verificationMethod: randomMethod,
      timestamp: new Date().toISOString()
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Header with WebSocket Status */}
      <div className="p-6 rounded-3xl bg-[#0A0A0B] border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
              <Globe className="w-4 h-4 text-white" /> Attendance Solar System Orbit & Time Machine
            </h2>
            
            {/* Real-Time WebSocket Connection Badge */}
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 border transition-all ${
                wsConnected
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              }`}
            >
              <Radio className={`w-3 h-3 ${wsConnected ? 'animate-pulse text-emerald-400' : 'text-amber-400'}`} />
              {wsConnected ? `WS SYNC ACTIVE (${onlineClients} LIVE)` : 'RECONNECTING WS...'}
            </span>
          </div>
          <p className="text-xs text-zinc-500">
            Real-time WebSocket-synchronized celestial visualizer updating orbits instantly when students mark attendance
          </p>
        </div>

        {/* Time Machine Playback Controls */}
        <div className="flex items-center gap-2 bg-[#020203] p-2 rounded-2xl border border-zinc-800 font-mono shrink-0">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2 rounded-xl bg-white text-black hover:bg-zinc-200 transition-colors shadow-sm"
            title={isPlaying ? 'Pause Replay' : 'Play Time-Lapse'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>
          <button
            onClick={() => { setTimelineDay(1); setIsPlaying(false); }}
            className="p-2 rounded-xl bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
            title="Reset Timeline to Day 1"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <span className="text-xs text-white px-3 font-bold">Day {timelineDay} / 90</span>
        </div>
      </div>

      {/* Floating WebSocket Real-Time Event Notification Toast */}
      {latestToast && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/20 via-[#0A0A0B] to-amber-500/20 border-2 border-emerald-400 text-white flex items-center justify-between shadow-2xl animate-in slide-in-from-top-4 duration-300 font-mono text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500 text-black font-bold">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-emerald-400 uppercase tracking-wide">WEBSOCKET LIVE ATTENDANCE SYNCED</span>
                <span className="text-[10px] text-zinc-400">({latestToast.timestamp})</span>
              </div>
              <div className="text-zinc-200 mt-0.5">
                <strong className="text-white">{latestToast.studentName}</strong> marked attendance in{' '}
                <span className="text-amber-400 font-bold">{latestToast.subjectName} ({latestToast.subjectCode})</span> via{' '}
                <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-emerald-300 border border-emerald-500/30 text-[10px]">
                  {latestToast.verificationMethod}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => setLatestToast(null)}
            className="text-zinc-400 hover:text-white text-xs px-2 py-1 rounded bg-zinc-900 border border-zinc-800"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Orbit Stage & Control Column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Interactive Orbit Canvas Stage */}
        <div className="lg:col-span-2 rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 flex flex-col items-center justify-center relative min-h-[500px] overflow-hidden">
          
          {/* Subtle Background Mesh */}
          <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none"></div>

          {/* Center Student Node */}
          <div className="z-10 text-center space-y-2">
            <div className="relative w-20 h-20 rounded-full bg-[#020203] border-2 border-white p-1 mx-auto shadow-2xl flex items-center justify-center">
              <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
              <span className="absolute -bottom-1 -right-1 p-1 rounded-full bg-emerald-500 text-black">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </span>
            </div>
            <div className="text-xs font-bold text-white">{user.name}</div>
            <div className="text-[10px] text-zinc-500 font-mono">ORBITAL CENTER NODE</div>
          </div>

          {/* Concentric Subject Orbits */}
          {subjects.map((sub) => {
            const currentRate = getDynamicRate(sub.baseRate);
            const isSelected = selectedSubject === sub.code;
            const isPulsing = pulsingSubject === sub.code;

            return (
              <div
                key={sub.code}
                onClick={() => setSelectedSubject(sub.code)}
                style={{
                  width: `${sub.distance * 1.6}px`,
                  height: `${sub.distance * 1.6}px`
                }}
                className={`absolute rounded-full border transition-all cursor-pointer flex items-center justify-start p-2 ${
                  isPulsing
                    ? 'border-emerald-400 border-2 shadow-[0_0_35px_rgba(52,211,153,0.6)] animate-pulse scale-105'
                    : isSelected
                    ? 'border-white border-dashed shadow-[0_0_20px_rgba(255,255,255,0.2)]'
                    : 'border-zinc-800/80 hover:border-zinc-700'
                }`}
              >
                {/* Orbit Planet Badge */}
                <div
                  className={`rounded-full border shadow-lg flex flex-col items-center justify-center transition-all ${sub.size} ${sub.color} ${
                    isPulsing ? 'ring-4 ring-emerald-400 animate-bounce' : ''
                  }`}
                >
                  <span className="text-[10px] font-bold font-mono">{sub.code}</span>
                  <span className="text-[9px] font-mono">{currentRate}%</span>
                </div>
              </div>
            );
          })}

          {/* Interactive Live WebSocket Test Trigger */}
          <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-[#020203]/90 border border-zinc-800 backdrop-blur-md font-mono text-xs">
            <span className="text-zinc-400 text-[11px] font-bold flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400 animate-pulse" /> Test Real-Time WebSocket Sync:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {subjects.map(s => (
                <button
                  key={s.code}
                  onClick={() => handleSimulateWsMark(s.code, s.name)}
                  className="px-2.5 py-1 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 text-[10px] font-bold transition-all hover:scale-105 active:scale-95"
                  title={`Simulate student check-in for ${s.name}`}
                >
                  + Mark {s.code}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Timeline Slider, AI Narrative & Live WebSocket Feed */}
        <div className="lg:col-span-1 rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-6">
          
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-zinc-500 uppercase tracking-widest">Semester Timeline Scrub</span>
              <span className="font-mono text-white font-bold">Day {timelineDay}</span>
            </div>
            <input
              type="range"
              min={1}
              max={90}
              value={timelineDay}
              onChange={(e) => setTimelineDay(Number(e.target.value))}
              className="w-full accent-white bg-zinc-800 h-2 rounded-lg cursor-pointer"
            />
          </div>

          {/* AI Story Narrative Card */}
          <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400 uppercase tracking-widest">
              <Sparkles className="w-4 h-4 text-white" /> AI Story Mode Narrative
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed font-sans pt-1">
              {getStoryText()}
            </p>
          </div>

          {/* LIVE WEBSOCKET EVENT STREAM LOG */}
          <div className="space-y-3 font-mono">
            <div className="flex items-center justify-between">
              <h4 className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> Live WebSocket Stream Log
              </h4>
              <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                REAL-TIME
              </span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {liveEventFeed.map((evt) => (
                <div
                  key={evt.id}
                  className="p-3 rounded-2xl bg-[#020203] border border-zinc-800/80 flex items-center justify-between text-xs hover:border-zinc-700 transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <span>{evt.studentName}</span>
                      <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.2 rounded border border-amber-500/30">
                        {evt.subjectCode}
                      </span>
                    </div>
                    <div className="text-[10px] text-zinc-500">{evt.subjectName}</div>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 uppercase">
                      {evt.verificationMethod}
                    </div>
                    <div className="text-[9px] text-zinc-500 mt-1">{evt.timestamp}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subject Detail Breakout */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest">Orbiting Subjects Breakdown</h4>
            {subjects.map((s) => {
              const rate = getDynamicRate(s.baseRate);
              return (
                <div key={s.code} className="p-3 rounded-2xl bg-[#020203] border border-zinc-800/80 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-white">{s.name}</div>
                    <div className="text-[10px] text-zinc-500 font-mono">{s.code}</div>
                  </div>
                  <div className="text-right font-mono font-bold text-white">
                    {rate}%
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

    </div>
  );
};
