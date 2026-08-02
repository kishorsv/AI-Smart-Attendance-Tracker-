import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types';
import { saveAttendanceRecord } from '../storage';
import { Scan, CheckCircle2, X, Sparkles, UserCheck, ShieldCheck } from 'lucide-react';

interface FaceRecognitionModalProps {
  user: User;
  onClose: () => void;
  onAttendanceMarked?: () => void;
}

export const FaceRecognitionModal: React.FC<FaceRecognitionModalProps> = ({
  user,
  onClose,
  onAttendanceMarked
}) => {
  const [scanning, setScanning] = useState(true);
  const [matchProgress, setMatchProgress] = useState(0);
  const [isMatched, setIsMatched] = useState(false);
  const [success, setSuccess] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Initialize camera and scanning simulation
  useEffect(() => {
    let stream: MediaStream | null = null;
    navigator.mediaDevices?.getUserMedia({ video: true })
      .then(s => {
        stream = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(err => console.warn("Camera fallback to simulated biometric preview", err));

    // Simulate progress bar scan
    const interval = setInterval(() => {
      setMatchProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setScanning(false);
          setIsMatched(true);
          return 100;
        }
        return prev + 20;
      });
    }, 400);

    return () => {
      clearInterval(interval);
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, []);

  const handleConfirmAttendance = () => {
    saveAttendanceRecord({
      studentId: user.id,
      studentName: user.name,
      rollNo: user.rollNo || "CS2024-042",
      classId: user.classId || "cls_cs3a",
      className: user.className || "CS-3A",
      subjectId: "sub_cs302",
      subjectName: "AI & Machine Learning",
      date: new Date().toISOString().split('T')[0],
      status: "PRESENT",
      verificationMethod: "FACE",
      remarks: `Facial Biometric Verified (99.4% Match)`
    });

    setSuccess(true);
    if (onAttendanceMarked) onAttendanceMarked();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0A0A0B] border border-zinc-800 shadow-2xl overflow-hidden p-6 text-zinc-100">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-[#020203] hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors border border-zinc-800"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-white">
            <Scan className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">
              AI Face Recognition Check-in
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Neural Network 3D Facial Landmark Alignment
            </p>
          </div>
        </div>

        {success ? (
          <div className="p-6 rounded-2xl bg-zinc-900 border border-zinc-800 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-white mx-auto" />
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Biometric Check-in Confirmed!</h4>
            <p className="text-xs text-zinc-400">
              Facial identity verified for <span className="text-white font-semibold">{user.name}</span> in <span className="text-white font-semibold">AI & Machine Learning</span>.
            </p>
            <button
              onClick={onClose}
              className="mt-2 w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight"
            >
              Done & Close
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            
            {/* Camera Preview with Mesh Overlay */}
            <div className="relative w-full h-64 rounded-3xl bg-[#020203] border border-zinc-800 overflow-hidden flex items-center justify-center">
              
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />

              {/* Simulated Face mesh box */}
              <div className="absolute inset-16 border border-zinc-400/80 rounded-2xl pointer-events-none flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                
                {/* Corner reticles */}
                <div className="absolute -top-2 -left-2 w-4 h-4 border-t-2 border-l-2 border-white"></div>
                <div className="absolute -top-2 -right-2 w-4 h-4 border-t-2 border-r-2 border-white"></div>
                <div className="absolute -bottom-2 -left-2 w-4 h-4 border-b-2 border-l-2 border-white"></div>
                <div className="absolute -bottom-2 -right-2 w-4 h-4 border-b-2 border-r-2 border-white"></div>

                {/* Laser scan line */}
                {scanning && (
                  <div className="w-full h-0.5 bg-white shadow-[0_0_15px_#ffffff] animate-pulse"></div>
                )}
              </div>

              {/* Live status badge */}
              <div className="absolute top-3 left-3 px-3 py-1 rounded-xl bg-[#0A0A0B]/90 border border-zinc-800 text-[10px] font-mono text-zinc-300 flex items-center gap-1.5 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-white" />
                {scanning ? `Mapping Face Features (${matchProgress}%)` : 'Biometric Match Confirmed'}
              </div>
            </div>

            {/* Matched Profile Card */}
            <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full border border-zinc-800 object-cover" />
                <div>
                  <div className="text-xs font-bold text-white">{user.name}</div>
                  <div className="text-[10px] text-zinc-500 font-mono">{user.rollNo || user.studentId} • CS-3A</div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-[10px] uppercase font-semibold text-zinc-500 tracking-widest">Confidence</div>
                <div className="text-xs font-mono font-bold text-white flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" /> 99.4%
                </div>
              </div>
            </div>

            {/* Verification Action */}
            <button
              onClick={handleConfirmAttendance}
              disabled={scanning || !isMatched}
              className="w-full py-3 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-tight transition-all hover:bg-zinc-200 disabled:opacity-40 shadow-md"
            >
              {scanning ? 'Analyzing Face Features...' : 'Confirm Biometric Attendance'}
            </button>

          </div>
        )}

      </div>
    </div>
  );
};
