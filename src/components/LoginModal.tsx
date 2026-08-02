import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Scan,
  UserCheck,
  KeyRound,
  Sparkles,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Camera,
  RefreshCw,
  Cpu,
  Eye,
  X,
  Fingerprint,
  Zap,
  Globe
} from 'lucide-react';
import { UserRole, User } from '../types';
import { DEMO_USERS } from '../mockData';
import { playAlertChime } from '../utils/audioAlerts';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUser: (user: User) => void;
  currentActiveUser: User;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onSelectUser,
  currentActiveUser
}) => {
  const [authTab, setAuthTab] = useState<'persona' | 'face' | 'passkey'>('persona');
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scannedUser, setScannedUser] = useState<User | null>(null);
  const [authSuccess, setAuthSuccess] = useState(false);
  
  // Passkey form state
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [formError, setFormError] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  // Initialize camera for biometric simulation if face tab is active
  useEffect(() => {
    if (isOpen && authTab === 'face') {
      navigator.mediaDevices?.getUserMedia({ video: true })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setCameraActive(true);
          }
        })
        .catch(() => {
          setCameraActive(false);
        });
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, authTab]);

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  if (!isOpen) return null;

  // Execute authentication animation and complete sign in
  const executeLogin = (user: User) => {
    setScannedUser(user);
    setScanning(true);
    setScanProgress(0);

    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setScanning(false);
          setAuthSuccess(true);
          playAlertChime('high', 0.6);

          setTimeout(() => {
            onSelectUser(user);
            setAuthSuccess(false);
            onClose();
          }, 800);

          return 100;
        }
        return prev + 20;
      });
    }, 150);
  };

  const handlePasskeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    
    if (!emailInput) {
      setFormError('Please enter an institutional email or employee ID');
      return;
    }

    // Match email or fallback to student
    const matched = DEMO_USERS.find(u => u.email.toLowerCase().includes(emailInput.toLowerCase()) || u.role.toLowerCase() === emailInput.toLowerCase()) || DEMO_USERS[0];
    executeLogin(matched);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-[#020203]/95 backdrop-blur-xl animate-in fade-in duration-300">
      
      {/* Background Cybernetic Lines & Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f29370a_1px,transparent_1px),linear-gradient(to_bottom,#1f29370a_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      {/* Main Modal Container */}
      <div className="relative w-full max-w-2xl rounded-3xl bg-[#0A0A0B] border border-zinc-800 shadow-[0_0_50px_rgba(0,0,0,0.9)] overflow-hidden text-zinc-100">
        
        {/* Top OS Status Bar */}
        <div className="bg-[#020203] px-6 py-3 border-b border-zinc-800/80 flex items-center justify-between text-[11px] font-mono text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-white font-bold tracking-widest">ATTEND.AI OS v4.2</span>
            <span className="hidden sm:inline text-zinc-600">|</span>
            <span className="hidden sm:inline text-zinc-500">QUANTUM BIOMETRIC NODE #784</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <Shield className="w-3 h-3" /> 256-BIT ENCRYPTED
            </span>
            <button
              onClick={onClose}
              className="p-1 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6">

          {/* Hero Branding Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
              <Sparkles className="w-3 h-3 text-amber-400 animate-spin" />
              Ultra Premium Authentication Hub
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white font-mono">
              SECURE <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-white to-sky-400">IDENTITY</span> ACCESS
            </h2>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Select an AI Persona matrix, execute live face biometric matching, or passkey authentication to access the campus OS.
            </p>
          </div>

          {/* Tab Navigation Controls */}
          <div className="grid grid-cols-3 p-1 rounded-2xl bg-[#020203] border border-zinc-800/80 text-xs font-semibold">
            <button
              onClick={() => setAuthTab('persona')}
              className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                authTab === 'persona'
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Persona Matrix</span>
              <span className="sm:hidden">Roles</span>
            </button>

            <button
              onClick={() => setAuthTab('face')}
              className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                authTab === 'face'
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Scan className="w-4 h-4" />
              <span className="hidden sm:inline">AI Face Scan</span>
              <span className="sm:hidden">Biometrics</span>
            </button>

            <button
              onClick={() => setAuthTab('passkey')}
              className={`py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                authTab === 'passkey'
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              <span className="hidden sm:inline">Cyber Passkey</span>
              <span className="sm:hidden">Credentials</span>
            </button>
          </div>

          {/* TAB 1: PERSONA MATRIX */}
          {authTab === 'persona' && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center justify-between">
                <span>INSTANT AUTHORIZED PERSONAS</span>
                <span>4 DEMO ACCOUNTS READY</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEMO_USERS.map((user) => {
                  const isCurrent = currentActiveUser.id === user.id;

                  const roleColor = {
                    student: 'border-emerald-500/40 hover:border-emerald-500 bg-emerald-500/5',
                    teacher: 'border-blue-500/40 hover:border-blue-500 bg-blue-500/5',
                    admin: 'border-purple-500/40 hover:border-purple-500 bg-purple-500/5',
                    parent: 'border-amber-500/40 hover:border-amber-500 bg-amber-500/5'
                  }[user.role];

                  return (
                    <button
                      key={user.id}
                      onClick={() => executeLogin(user)}
                      className={`p-4 rounded-2xl border text-left transition-all duration-200 relative group ${roleColor} hover:shadow-xl ${
                        isCurrent ? 'ring-2 ring-white bg-zinc-900/80' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-10 h-10 rounded-full border border-zinc-700 object-cover"
                          />
                          <div>
                            <div className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors flex items-center gap-1.5">
                              {user.name}
                              {isCurrent && <span className="text-[9px] bg-white text-black px-1.5 py-0.2 rounded font-mono font-bold">ACTIVE</span>}
                            </div>
                            <div className="text-[10px] text-zinc-400 font-mono capitalize">
                              {user.role} • {user.department || 'Campus Security'}
                            </div>
                          </div>
                        </div>

                        <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                        <span>CLEARANCE: LEVEL {user.role === 'admin' ? '3 (FULL)' : '2'}</span>
                        <span className="text-emerald-400">FACIAL VECTOR MATCHED</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: AI FACE SCAN BIOMETRICS */}
          {authTab === 'face' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800/80 text-center space-y-4 relative overflow-hidden">
                
                {/* Camera / Feed Container */}
                <div className="relative w-full h-52 sm:h-60 rounded-xl bg-black border border-zinc-800 flex items-center justify-center overflow-hidden">
                  
                  {cameraActive ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform scale-x-[-1]"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-zinc-500">
                      <Camera className="w-8 h-8 text-zinc-600 animate-pulse" />
                      <span className="text-xs font-mono">SIMULATED OPTIC FEED ACTIVE</span>
                      <span className="text-[10px] text-zinc-600">Align face inside biometric reticle</span>
                    </div>
                  )}

                  {/* Biometric Scanning Overlay Mesh */}
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-44 h-44 rounded-full border-2 border-dashed border-amber-400/60 animate-[spin_10s_linear_infinite] flex items-center justify-center">
                      <div className="w-36 h-36 rounded-full border border-sky-400/40 animate-ping"></div>
                    </div>
                    {/* Corner Reticles */}
                    <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-amber-400"></div>
                    <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-amber-400"></div>
                    <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-amber-400"></div>
                    <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-amber-400"></div>

                    <div className="absolute bottom-3 left-4 bg-black/80 backdrop-blur px-2.5 py-1 rounded text-[10px] font-mono text-emerald-400 border border-emerald-500/30">
                      VECTOR MATCH: 99.8%
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <div className="text-xs font-bold text-white">Select Student or Faculty Face Profile</div>
                    <div className="text-[10px] text-zinc-500">Instant facial recognition authentication</div>
                  </div>

                  <div className="flex gap-2">
                    {DEMO_USERS.slice(0, 2).map((user) => (
                      <button
                        key={user.id}
                        onClick={() => executeLogin(user)}
                        className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-xs text-zinc-300 hover:text-white transition-all font-mono"
                      >
                        Scan as {user.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 3: CYBER PASSKEY & CREDENTIALS */}
          {authTab === 'passkey' && (
            <form onSubmit={handlePasskeySubmit} className="space-y-4 animate-in fade-in duration-200">
              
              {formError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-1.5">
                    Institutional Email / Employee ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. alex.rivera@university.edu or 'student'"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-400 transition-colors font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-400 mb-1.5">
                    Quantum Passkey / Master Key
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-400 transition-colors font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => executeLogin(DEMO_USERS[0])}
                  className="text-xs text-zinc-400 hover:text-white transition-colors underline font-mono"
                >
                  Use One-Click Magic Token
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-colors shadow-lg flex items-center gap-2"
                >
                  Authenticate <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

        </div>

        {/* SCANNING & AUTHENTICATION OVERLAY */}
        {scanning && (
          <div className="absolute inset-0 z-50 bg-[#0A0A0B]/95 backdrop-blur-md flex flex-col items-center justify-center p-6 space-y-4 animate-in fade-in duration-200">
            <div className="relative w-20 h-20 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-zinc-800 border-t-amber-400 animate-spin"></div>
              <Cpu className="w-8 h-8 text-amber-400" />
            </div>

            <div className="text-center space-y-1">
              <div className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                VERIFYING QUANTUM BIOMETRIC SIGNATURE
              </div>
              <div className="text-lg font-bold text-white font-mono">
                {scannedUser?.name}
              </div>
              <div className="text-xs text-amber-400 font-mono">
                CLEARANCE LEVEL {scanProgress}% COMPLETED
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-64 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-150"
                style={{ width: `${scanProgress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* AUTH SUCCESS CONFIRMATION */}
        {authSuccess && (
          <div className="absolute inset-0 z-50 bg-emerald-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 space-y-3 animate-in zoom-in-95 duration-200">
            <CheckCircle2 className="w-16 h-16 text-emerald-400 animate-bounce" />
            <div className="text-center space-y-1">
              <div className="text-xl font-black text-white font-mono tracking-tight">
                ACCESS GRANTED
              </div>
              <div className="text-xs text-emerald-300 font-mono">
                WELCOME BACK, {scannedUser?.name.toUpperCase()}
              </div>
            </div>
          </div>
        )}

        {/* Footer info */}
        <div className="bg-[#020203] px-6 py-3 border-t border-zinc-800/80 flex items-center justify-between text-[10px] font-mono text-zinc-500">
          <span>SECURE BIOMETRIC PROTOCOL • SHA-256 ENCRYPTED</span>
          <span>CAMPUS OS AI CORE ONLINE</span>
        </div>

      </div>
    </div>
  );
};
