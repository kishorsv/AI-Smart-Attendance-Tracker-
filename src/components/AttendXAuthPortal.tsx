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
  EyeOff,
  X,
  Fingerprint,
  Zap,
  Globe,
  Mail,
  Smartphone,
  UserPlus,
  Compass,
  Check,
  Building,
  GraduationCap,
  Briefcase,
  Play
} from 'lucide-react';
import { UserRole, User } from '../types';
import { DEMO_USERS } from '../mockData';
import { playAlertChime } from '../utils/audioAlerts';

interface AttendXAuthPortalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUser: (user: User) => void;
  currentActiveUser: User;
  onOpenWorkspaceModal?: () => void;
}

export const AttendXAuthPortal: React.FC<AttendXAuthPortalProps> = ({
  isOpen,
  onClose,
  onSelectUser,
  currentActiveUser,
  onOpenWorkspaceModal
}) => {
  // Mode selection
  const [showSplash, setShowSplash] = useState(false);
  const [authMethod, setAuthMethod] = useState<'persona' | 'email' | 'phone' | 'face' | 'register'>('persona');
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  
  // Phone & OTP
  const [countryCode, setCountryCode] = useState('+1');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState(['', '', '', '']);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(30);

  // College First Registration
  const [regCollegeCode, setRegCollegeCode] = useState('OXFTECH-JOIN-4921');
  const [regUsn, setRegUsn] = useState('CS2026-108');
  const [regSemester, setRegSemester] = useState('6');
  const [regSection, setRegSection] = useState('A');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('student');
  const [regDept, setRegDept] = useState('Computer Science');

  // Camera for Biometrics
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [faceScanningProgress, setFaceScanningProgress] = useState(0);

  // 3D Card Tilt State
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Post-login AI Onboarding Loader
  const [aiLoadingState, setAiLoadingState] = useState<string | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [targetUser, setTargetUser] = useState<User | null>(null);

  // Canvas background ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Particle Galaxy & Aurora Canvas Background
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particle nodes
    const particles: { x: number; y: number; vx: number; vy: number; radius: number; alpha: number }[] = [];
    for (let i = 0; i < 65; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: Math.random() * 2 + 1,
        alpha: Math.random() * 0.6 + 0.2
      });
    }

    let time = 0;

    const render = () => {
      time += 0.01;
      ctx.clearRect(0, 0, width, height);

      // Aurora gradient background
      const grad = ctx.createRadialGradient(
        width * 0.5 + Math.sin(time * 0.5) * 100,
        height * 0.3 + Math.cos(time * 0.3) * 80,
        50,
        width * 0.5,
        height * 0.5,
        Math.max(width, height)
      );
      grad.addColorStop(0, 'rgba(120, 53, 15, 0.15)'); // Soft Amber
      grad.addColorStop(0.5, 'rgba(15, 23, 42, 0.95)'); // Deep Slate
      grad.addColorStop(1, '#050505'); // Deep Black
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Draw particle constellation
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.12)';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 158, 11, ${p.alpha})`;
        ctx.fill();

        // Connect nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isOpen]);

  // Handle Camera initialization for Face Scan
  useEffect(() => {
    if (isOpen && authMethod === 'face') {
      navigator.mediaDevices?.getUserMedia({ video: true })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setCameraActive(true);
          }
        })
        .catch(() => setCameraActive(false));
    } else {
      stopCamera();
    }

    return () => stopCamera();
  }, [isOpen, authMethod]);

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  // Mouse tilt effect calculation
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -6; // max 6 deg
    const rotateY = ((x - centerX) / centerX) * 6;

    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  // OTP Countdown Timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (otpSent && otpCountdown > 0) {
      timer = setTimeout(() => setOtpCountdown(prev => prev - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [otpSent, otpCountdown]);

  if (!isOpen) return null;

  // Execute Login Transition with AI Onboarding Progress
  const triggerLoginSequence = (user: User) => {
    setTargetUser(user);
    setLoadingProgress(0);
    playAlertChime('high', 0.5);

    const steps = [
      "Authenticating Biometric Vector...",
      "Connecting to Campus Quantum Mesh...",
      "Fetching Today's AI Attendance Schedule...",
      "Preparing Personalized Dashboard..."
    ];

    let currentStepIndex = 0;
    setAiLoadingState(steps[0]);

    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        const next = prev + 25;
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onSelectUser(user);
            setAiLoadingState(null);
            onClose();
          }, 600);
          return 100;
        }

        currentStepIndex++;
        if (steps[currentStepIndex]) {
          setAiLoadingState(steps[currentStepIndex]);
        }
        return next;
      });
    }, 350);
  };

  // Social Auth Handler
  const handleSocialAuth = (provider: string) => {
    const matched = DEMO_USERS.find(u => u.role === 'student') || DEMO_USERS[0];
    triggerLoginSequence(matched);
  };

  // Registration Form Handler
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: regName || 'Alex Rivera',
      email: regEmail || 'alex.rivera@university.edu',
      role: regRole,
      department: regDept,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
    };
    triggerLoginSequence(newUser);
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-[#050505]/95 backdrop-blur-2xl animate-in fade-in duration-300">
      
      {/* Dynamic Background Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Replay Splash Intro Button */}
      <div className="absolute top-4 left-4 z-20">
        <button
          onClick={() => setShowSplash(true)}
          className="px-3 py-1.5 rounded-xl bg-black/60 border border-zinc-800 hover:border-amber-500/50 text-[11px] font-mono text-zinc-400 hover:text-amber-400 transition-all flex items-center gap-1.5 backdrop-blur-md"
        >
          <Play className="w-3 h-3 text-amber-400" /> Replay Splash Intro
        </button>
      </div>

      {/* Top OS Bar */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <div className="px-3 py-1 rounded-full bg-black/60 border border-zinc-800 text-[11px] font-mono text-emerald-400 flex items-center gap-1.5 backdrop-blur-md">
          <Shield className="w-3.5 h-3.5" /> SHA-256 SECURED
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-black/60 border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* FULL-SCREEN CINEMATIC SPLASH SCREEN */}
      {showSplash ? (
        <div className="relative z-30 flex flex-col items-center justify-center text-center p-6 space-y-6 max-w-lg animate-in zoom-in-95 duration-300">
          
          {/* Animated 3D Quantum Logo */}
          <div className="relative w-28 h-28 flex items-center justify-center">
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-amber-500 to-indigo-600 blur-2xl opacity-40 animate-pulse"></div>
            <div className="relative w-full h-full rounded-3xl bg-[#0A0A0B] border border-amber-500/50 shadow-2xl flex items-center justify-center transform hover:rotate-6 transition-transform">
              <Cpu className="w-12 h-12 text-amber-400 animate-[spin_8s_linear_infinite]" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white font-mono">
              AttendX <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-white to-sky-400">AI</span>
            </h1>
            <p className="text-xs text-zinc-400 font-mono tracking-widest uppercase">
              Smart Attendance Powered by Artificial Intelligence
            </p>
          </div>

          <button
            onClick={() => setShowSplash(false)}
            className="px-8 py-3 rounded-2xl bg-white text-black font-bold text-xs uppercase tracking-widest hover:bg-zinc-200 transition-colors shadow-2xl flex items-center gap-2 font-mono"
          >
            Enter AI Workspace <ArrowRight className="w-4 h-4" />
          </button>

        </div>
      ) : (

        /* MAIN 3D GLASS LOGIN CARD CONTAINER */
        <div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transition: 'transform 0.1s ease-out'
          }}
          className="relative z-20 w-full max-w-xl rounded-3xl bg-[#0A0A0B]/90 border border-zinc-800/80 shadow-[0_0_80px_rgba(0,0,0,0.95)] backdrop-blur-2xl overflow-hidden text-zinc-100 p-6 sm:p-8 space-y-6"
        >

          {/* Card Header & Brand */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-800 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
              <Sparkles className="w-3 h-3 text-amber-400" />
              AttendX AI Operating System
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white font-mono">
              WELCOME <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-indigo-400">BACK</span>
            </h2>
            <p className="text-xs text-zinc-400">
              Securely access your AI Attendance Workspace & Campus Analytics.
            </p>
          </div>

          {/* Auth Method Navigation Tabs */}
          <div className="grid grid-cols-5 p-1 rounded-2xl bg-[#020203] border border-zinc-800/80 text-[11px] font-semibold">
            <button
              onClick={() => setAuthMethod('persona')}
              className={`py-2 rounded-xl transition-all flex flex-col items-center justify-center gap-1 ${
                authMethod === 'persona' ? 'bg-white text-black font-bold shadow-md' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Persona</span>
            </button>

            <button
              onClick={() => setAuthMethod('email')}
              className={`py-2 rounded-xl transition-all flex flex-col items-center justify-center gap-1 ${
                authMethod === 'email' ? 'bg-white text-black font-bold shadow-md' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Passkey</span>
            </button>

            <button
              onClick={() => setAuthMethod('phone')}
              className={`py-2 rounded-xl transition-all flex flex-col items-center justify-center gap-1 ${
                authMethod === 'phone' ? 'bg-white text-black font-bold shadow-md' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>OTP</span>
            </button>

            <button
              onClick={() => setAuthMethod('face')}
              className={`py-2 rounded-xl transition-all flex flex-col items-center justify-center gap-1 ${
                authMethod === 'face' ? 'bg-white text-black font-bold shadow-md' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Scan className="w-3.5 h-3.5" />
              <span>Face AI</span>
            </button>

            <button
              onClick={() => setAuthMethod('register')}
              className={`py-2 rounded-xl transition-all flex flex-col items-center justify-center gap-1 ${
                authMethod === 'register' ? 'bg-white text-black font-bold shadow-md' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Register</span>
            </button>
          </div>

          {/* METHOD 1: PERSONA MATRIX (ONE CLICK INSTANT LOGIN) */}
          {authMethod === 'persona' && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest flex items-center justify-between">
                <span>INSTANT AUTHORIZED ROLES</span>
                <span className="text-amber-400">SELECT PERSONA</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEMO_USERS.map((user) => {
                  const isActive = currentActiveUser.id === user.id;

                  return (
                    <button
                      key={user.id}
                      onClick={() => triggerLoginSequence(user)}
                      className={`p-3.5 rounded-2xl border text-left transition-all duration-200 group bg-[#020203]/80 border-zinc-800 hover:border-amber-500/60 hover:shadow-lg ${
                        isActive ? 'ring-2 ring-white bg-zinc-900' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-9 h-9 rounded-full border border-zinc-700 object-cover"
                          />
                          <div>
                            <div className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors flex items-center gap-1">
                              {user.name}
                              {isActive && <span className="text-[9px] bg-white text-black px-1 rounded font-mono font-bold">ACTIVE</span>}
                            </div>
                            <div className="text-[10px] text-zinc-400 font-mono capitalize">
                              {user.role} • {user.department || 'Campus'}
                            </div>
                          </div>
                        </div>

                        <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* METHOD 2: EMAIL & PASSWORD WITH SOCIAL SSO */}
          {authMethod === 'email' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              
              <form onSubmit={(e) => { e.preventDefault(); triggerLoginSequence(DEMO_USERS[0]); }} className="space-y-3">
                
                {/* Floating Email Field */}
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                    Institutional Email / Employee ID
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      placeholder="alex.rivera@university.edu"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-400 transition-all font-mono"
                    />
                    <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] font-mono text-zinc-400 uppercase">
                      Password
                    </label>
                    <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Password reset link dispatched to your registered institutional email.'); }} className="text-[10px] text-zinc-400 hover:text-white underline">
                      Forgot Password?
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-400 transition-all font-mono"
                    />
                    <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-zinc-500 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me Toggle */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-zinc-400">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded accent-amber-400 bg-zinc-900 border-zinc-800"
                    />
                    <span>Remember this trusted device</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  Sign In to AttendX AI <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Social SSO Buttons */}
              <div className="pt-2 border-t border-zinc-800/80 space-y-2">
                <div className="text-[10px] font-mono text-zinc-500 text-center uppercase tracking-widest">
                  OR CONTINUE WITH SINGLE SIGN-ON
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {['Google', 'Microsoft', 'GitHub', 'Apple'].map((provider) => (
                    <button
                      key={provider}
                      onClick={() => handleSocialAuth(provider)}
                      className="py-2 rounded-xl bg-[#020203] border border-zinc-800 hover:border-zinc-700 text-[11px] font-medium text-zinc-300 hover:text-white transition-all text-center"
                    >
                      {provider}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* METHOD 3: PHONE NUMBER & OTP LOGIN */}
          {authMethod === 'phone' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {!otpSent ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                      Registered Mobile Number
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                        className="px-3 py-2.5 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                      >
                        <option value="+1">+1 (US)</option>
                        <option value="+91">+91 (IN)</option>
                        <option value="+44">+44 (UK)</option>
                        <option value="+81">+81 (JP)</option>
                      </select>
                      <input
                        type="tel"
                        placeholder="9876543210"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-amber-400 font-mono"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setOtpSent(true);
                      setOtpCountdown(30);
                    }}
                    className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-all shadow-lg flex items-center justify-center gap-2"
                  >
                    Dispatch Security OTP <Smartphone className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4 text-center">
                  <div className="text-xs text-zinc-300">
                    Enter the 4-digit OTP code sent to <span className="text-amber-400 font-mono font-bold">{countryCode} {phoneNumber || '9876543210'}</span>
                  </div>

                  {/* 4 Digit OTP Inputs */}
                  <div className="flex justify-center gap-3">
                    {[0, 1, 2, 3].map((idx) => (
                      <input
                        key={idx}
                        type="text"
                        maxLength={1}
                        value={otpCode[idx]}
                        onChange={(e) => {
                          const val = e.target.value;
                          const next = [...otpCode];
                          next[idx] = val;
                          setOtpCode(next);
                          if (val && idx < 3) {
                            const nextInput = e.target.nextElementSibling as HTMLInputElement;
                            nextInput?.focus();
                          }
                        }}
                        className="w-12 h-12 rounded-xl bg-[#020203] border border-zinc-800 text-center text-lg font-mono font-bold text-white focus:border-amber-400 focus:outline-none"
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-zinc-500 pt-2">
                    <button
                      onClick={() => setOtpSent(false)}
                      className="hover:text-white underline"
                    >
                      Change Number
                    </button>
                    <span>Resend in {otpCountdown}s</span>
                  </div>

                  <button
                    onClick={() => triggerLoginSequence(DEMO_USERS[0])}
                    className="w-full py-2.5 rounded-xl bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider hover:bg-emerald-300 transition-all shadow-lg flex items-center justify-center gap-2"
                  >
                    Verify & Access Workspace <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* METHOD 4: BIOMETRIC & AI FACE RECOGNITION */}
          {authMethod === 'face' && (
            <div className="space-y-3 animate-in fade-in duration-200">
              <div className="p-3.5 rounded-2xl bg-[#020203] border border-zinc-800 space-y-3 text-center">
                
                {/* Camera Feed */}
                <div className="relative w-full h-48 rounded-xl bg-black border border-zinc-800 flex items-center justify-center overflow-hidden">
                  {cameraActive ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform scale-x-[-1]"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-zinc-500">
                      <Camera className="w-7 h-7 text-zinc-600 animate-pulse" />
                      <span className="text-xs font-mono">SIMULATED OPTICAL MATRIX</span>
                    </div>
                  )}

                  {/* Facial Scanning Grid */}
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-36 h-36 rounded-full border border-dashed border-amber-400 animate-[spin_8s_linear_infinite]" />
                    <div className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-amber-400"></div>
                    <div className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-amber-400"></div>
                    <div className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-amber-400"></div>
                    <div className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-amber-400"></div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400 text-[11px]">Instant Facial Recognition</span>
                  <button
                    onClick={() => triggerLoginSequence(DEMO_USERS[0])}
                    className="px-3 py-1.5 rounded-xl bg-amber-400 text-black font-bold text-[11px] hover:bg-amber-300 transition-colors"
                  >
                    Match & Log In
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* METHOD 5: REGISTRATION FORM (COLLEGE FIRST ONBOARDING) */}
          {authMethod === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3 animate-in fade-in duration-200">
              
              {/* College First Notice Banner */}
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-mono flex items-start gap-2">
                <Building className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                <div>
                  <span className="font-bold uppercase tracking-wider block">COLLEGE-FIRST ONBOARDING MODEL</span>
                  <span>Students & faculty must register using their official College Join Code. New institutions must register their workspace first.</span>
                </div>
              </div>

              {/* Direct College Registration CTA */}
              {onOpenWorkspaceModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWorkspaceModal();
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-zinc-900 border border-amber-500/40 text-amber-400 hover:bg-zinc-800 text-[11px] font-mono font-bold flex items-center justify-between transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4" /> Are you a Principal / Super Admin?
                  </span>
                  <span className="underline uppercase tracking-wider text-[10px]">Register New College &rarr;</span>
                </button>
              )}

              {/* College Join Code */}
              <div>
                <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                  College Join Code / Invitation Token *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. OXFTECH-JOIN-4921"
                  value={regCollegeCode}
                  onChange={(e) => setRegCollegeCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-amber-500/40 text-xs text-amber-400 font-bold focus:outline-none focus:border-amber-400 font-mono uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Alex Rivera"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:border-amber-400 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Institutional Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="alex@oxfordtech.edu"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:border-amber-400 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Role *</label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:border-amber-400 font-mono capitalize"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Faculty / Teacher</option>
                    <option value="admin">Administrator</option>
                    <option value="parent">Parent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">USN / Student ID / Roll No</label>
                  <input
                    type="text"
                    placeholder="e.g. CS2026-108"
                    value={regUsn}
                    onChange={(e) => setRegUsn(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:border-amber-400 font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Department</label>
                  <input
                    type="text"
                    value={regDept}
                    onChange={(e) => setRegDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:border-amber-400 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Semester</label>
                  <input
                    type="text"
                    value={regSemester}
                    onChange={(e) => setRegSemester(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:border-amber-400 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Section</label>
                  <input
                    type="text"
                    value={regSection}
                    onChange={(e) => setRegSection(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:border-amber-400 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase tracking-wider hover:bg-zinc-200 transition-all shadow-lg flex items-center justify-center gap-2 mt-2"
              >
                Link College Account & Join Workspace <UserPlus className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* AI WELCOME ONBOARDING PROGRESS OVERLAY */}
          {aiLoadingState && (
            <div className="absolute inset-0 z-50 bg-[#0A0A0B]/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 space-y-4 animate-in fade-in duration-200 text-center">
              <div className="relative w-16 h-16 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-2 border-zinc-800 border-t-amber-400 animate-spin"></div>
                <Cpu className="w-7 h-7 text-amber-400" />
              </div>

              <div className="space-y-1">
                <div className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                  {aiLoadingState}
                </div>
                <div className="text-base font-bold text-white font-mono">
                  Welcome back, {targetUser?.name}
                </div>
              </div>

              {/* Loading Bar */}
              <div className="w-56 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-200"
                  style={{ width: `${loadingProgress}%` }}
                ></div>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
