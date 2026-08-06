/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserRole, User } from './types';
import { Sparkles } from 'lucide-react';
import { initializeStorage, getActiveUser, setActiveUserId, getUsers } from './storage';
import { DEMO_USERS } from './mockData';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ParentDashboard } from './components/ParentDashboard';
import { QrAttendanceModal } from './components/QrAttendanceModal';
import { GeofenceModal } from './components/GeofenceModal';
import { FaceRecognitionModal } from './components/FaceRecognitionModal';
import { AiAnalyticsModal } from './components/AiAnalyticsModal';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { AttendanceCalendar } from './components/AttendanceCalendar';
import { LeaveManagement } from './components/LeaveManagement';
import { ReportsExporter } from './components/ReportsExporter';
import { GamificationWidget } from './components/GamificationWidget';
import { SmartTimetable } from './components/SmartTimetable';
import { SecurityAuditLogs } from './components/SecurityAuditLogs';
import { CampusDigitalTwin } from './components/CampusDigitalTwin';
import { AttendanceOrbit } from './components/AttendanceOrbit';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { SmartCampusAlerts } from './components/SmartCampusAlerts';
import { SettingsModal } from './components/SettingsModal';
import { AttendXAuthPortal } from './components/AttendXAuthPortal';
import { FeeManagement } from './components/FeeManagement';
import { AcademicRecords } from './components/AcademicRecords';
import { CollegeWorkspaceModal } from './components/CollegeWorkspaceModal';
import { GlobalVoiceListener } from './components/GlobalVoiceListener';
import { RightSidebar } from './components/RightSidebar';
import { DashboardSkeleton } from './components/DashboardSkeleton';
import { DEMO_COLLEGES } from './mockData';
import { CollegeWorkspace } from './types';

export default function App() {
  // Initialize storage defaults on app load
  useEffect(() => {
    initializeStorage();
  }, []);

  const [activeUser, setActiveUser] = useState<User>(() => getActiveUser());
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isDark, setIsDark] = useState<boolean>(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  // Global Voice Command Listener State
  const [isListeningVoice, setIsListeningVoice] = useState(false);

  // Multi-Tenant Workspaces State
  const [workspaces, setWorkspaces] = useState<CollegeWorkspace[]>(DEMO_COLLEGES);
  const [activeWorkspace, setActiveWorkspace] = useState<CollegeWorkspace>(DEMO_COLLEGES[0]);
  const [showWorkspaceModal, setShowWorkspaceModal] = useState(false);

  // Login & Authentication Modal State
  const [showLoginModal, setShowLoginModal] = useState(false);

  // Audio & Settings State
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [chimeVolume, setChimeVolume] = useState(0.5);
  const [highUrgencyOnly, setHighUrgencyOnly] = useState(false);
  const [lowAttendanceEmailAlerts, setLowAttendanceEmailAlerts] = useState<boolean>(() => {
    return localStorage.getItem('attendx_low_attendance_email_alerts') !== 'false';
  });

  // Modals
  const [qrModalMode, setQrModalMode] = useState<'teacher' | 'student' | null>(null);
  const [showGeofenceModal, setShowGeofenceModal] = useState(false);
  const [showFaceModal, setShowFaceModal] = useState(false);
  const [showAiPredictModal, setShowAiPredictModal] = useState(false);
  const [showAiSummaryModal, setShowAiSummaryModal] = useState(false);
  const [showAiChatDrawer, setShowAiChatDrawer] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);

  // Tab Switching Loading Skeleton State
  const [isLoadingTab, setIsLoadingTab] = useState(false);

  useEffect(() => {
    setIsLoadingTab(true);
    const timer = setTimeout(() => {
      setIsLoadingTab(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [activeTab, activeUser.id]);

  // Listen for Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle Role Selection / Persona switch
  const handleSelectRole = (role: UserRole) => {
    const matchingUser = getUsers().find(u => u.role === role) || DEMO_USERS.find(u => u.role === role) || DEMO_USERS[0];
    setActiveUserId(matchingUser.id);
    setActiveUser(matchingUser);
    setActiveTab('overview');
  };

  const handleToggleTheme = () => {
    setIsDark(!isDark);
  };

  const refreshUserData = () => {
    setActiveUser(getActiveUser());
  };

  return (
    <div className="min-h-screen bg-[#090909] text-zinc-100 flex flex-col font-sans overflow-x-hidden">
      
      {/* Centered Application Container (Max Width 1600px, Padding 24px, Overflow Hidden) */}
      <div className="w-full max-w-[1600px] mx-auto min-h-screen flex flex-col px-4 sm:px-6 lg:px-8 py-4 overflow-x-hidden">
        
        {/* Top Header / Navbar */}
        <Header
          activeUser={activeUser}
          onSelectRole={handleSelectRole}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
          onOpenAiChat={() => setShowAiChatDrawer(true)}
          onOpenCommandPalette={() => setShowCommandPalette(true)}
          onOpenSettings={() => setShowSettingsModal(true)}
          onOpenLogin={() => setShowLoginModal(true)}
          activeWorkspace={activeWorkspace}
          onOpenWorkspaceModal={() => setShowWorkspaceModal(true)}
          isListeningVoice={isListeningVoice}
          onToggleVoiceListener={() => setIsListeningVoice(prev => !prev)}
          activeTab={activeTab}
          onNavigateTab={(tab) => setActiveTab(tab)}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed(prev => !prev)}
        />

        {/* Main Body Layout (Left Sidebar Navigation + Dashboard Grid) */}
        <div className="flex-1 flex flex-col md:flex-row gap-6 mt-6 overflow-x-hidden">
          
          {/* Left Navigation Sidebar */}
          <Sidebar
            role={activeUser.role}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onOpenWorkspaceModal={() => setShowWorkspaceModal(true)}
            activeWorkspaceName={activeWorkspace.name}
            isCollapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(prev => !prev)}
          />

          {/* App Layout CSS Grid: Main Dashboard (1fr) + Right Sidebar (340px) */}
          <div className="flex-1 grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 min-w-0">
            
            {/* Dynamic Tab Workspace Main Content (1fr) */}
            <main className="min-w-0 space-y-6">
              <AnimatePresence mode="wait">
                {isLoadingTab ? (
                  <motion.div
                    key="skeleton"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                  >
                    <DashboardSkeleton />
                  </motion.div>
                ) : (
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="space-y-6"
                  >
                    {/* TAB: Overview / Dashboard */}
                    {activeTab === 'overview' && (
                      <>
                        {activeUser.role === 'student' && (
                          <StudentDashboard
                            user={activeUser}
                            onOpenQrModal={() => setQrModalMode('student')}
                            onOpenGeofenceModal={() => setShowGeofenceModal(true)}
                            onOpenFaceModal={() => setShowFaceModal(true)}
                            onOpenAiPredictModal={() => setShowAiPredictModal(true)}
                            onOpenLeaveModal={() => setActiveTab('leaves')}
                          />
                        )}
                        {activeUser.role === 'teacher' && (
                          <TeacherDashboard
                            user={activeUser}
                            onOpenQrModal={() => setQrModalMode('teacher')}
                            onOpenAiSummaryModal={() => setShowAiPredictModal(true)}
                          />
                        )}
                        {activeUser.role === 'admin' && (
                          <AdminDashboard
                            user={activeUser}
                            onOpenAiSummaryModal={() => setShowAiPredictModal(true)}
                            onOpenQrModal={() => setQrModalMode('teacher')}
                          />
                        )}
                        {activeUser.role === 'parent' && (
                          <ParentDashboard user={activeUser} />
                        )}
                      </>
                    )}

                    {/* TAB: Mark Attendance (Student Quick Launch) */}
                    {activeTab === 'mark' && (
                      <div className="space-y-6">
                        <div className="p-6 rounded-[20px] bg-[#0F1117] border border-white/[0.08]">
                          <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest font-mono">Student Verification Station</h2>
                          <p className="text-xs text-zinc-400 mt-1">Select your preferred check-in method to record attendance</p>
                        </div>
                        <StudentDashboard
                          user={activeUser}
                          onOpenQrModal={() => setQrModalMode('student')}
                          onOpenGeofenceModal={() => setShowGeofenceModal(true)}
                          onOpenFaceModal={() => setShowFaceModal(true)}
                          onOpenAiPredictModal={() => setShowAiPredictModal(true)}
                          onOpenLeaveModal={() => setActiveTab('leaves')}
                        />
                      </div>
                    )}

                    {/* TAB: QR Generator / Scanner */}
                    {(activeTab === 'qr-generator' || activeTab === 'quick-mark') && (
                      <TeacherDashboard
                        user={activeUser}
                        onOpenQrModal={() => setQrModalMode('teacher')}
                        onOpenAiSummaryModal={() => setShowAiPredictModal(true)}
                      />
                    )}

                    {/* TAB: AI Predictor & Analytics */}
                    {(activeTab === 'ai-predict' || activeTab === 'ai-analytics' || activeTab === 'risk-watchlist') && (
                      <div className="space-y-6">
                        <div className="p-6 rounded-[20px] bg-[#0F1117] border border-white/[0.08] flex items-center justify-between">
                          <div>
                            <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-widest font-mono">AI Attendance Analytics & Predictions</h2>
                            <p className="text-xs text-zinc-400 mt-1">Machine Learning forecasting, absenteeism risk alerts, and target planning</p>
                          </div>
                          <button
                            onClick={() => setShowAiPredictModal(true)}
                            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs uppercase tracking-tight transition-colors shadow-md font-mono shrink-0"
                          >
                            Run Full AI Report
                          </button>
                        </div>
                        <AdminDashboard user={activeUser} onOpenAiSummaryModal={() => setShowAiPredictModal(true)} />
                      </div>
                    )}

                    {/* TAB: Calendar & Timeline */}
                    {activeTab === 'calendar' && (
                      <AttendanceCalendar user={activeUser} />
                    )}

                    {/* TAB: AI Campus Digital Twin */}
                    {activeTab === 'campus-map' && (
                      <CampusDigitalTwin />
                    )}

                    {/* TAB: Attendance Orbit & Time Machine */}
                    {activeTab === 'attendance-orbit' && (
                      <AttendanceOrbit user={activeUser} />
                    )}

                    {/* TAB: Gamification & Achievements */}
                    {activeTab === 'gamification' && (
                      <GamificationWidget user={activeUser} />
                    )}

                    {/* TAB: Smart Timetable & Schedule */}
                    {activeTab === 'timetable' && (
                      <SmartTimetable />
                    )}

                    {/* TAB: Enterprise Security & Audit Logs */}
                    {activeTab === 'security' && (
                      <SecurityAuditLogs />
                    )}

                    {/* TAB: Leave Management */}
                    {activeTab === 'leaves' && (
                      <LeaveManagement user={activeUser} />
                    )}

                    {/* TAB: Fee Management */}
                    {activeTab === 'fees' && (
                      <FeeManagement user={activeUser} />
                    )}

                    {/* TAB: Academic Records */}
                    {activeTab === 'academics' && (
                      <AcademicRecords user={activeUser} />
                    )}

                    {/* TAB: Reports & Exporter */}
                    {(activeTab === 'reports' || activeTab === 'departments') && (
                      <ReportsExporter user={activeUser} />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            {/* Right Sidebar Column (Width 340px, Profile Card, System Status) */}
            <RightSidebar
              user={activeUser}
              onSelectRole={handleSelectRole}
              onOpenSettings={() => setShowSettingsModal(true)}
              onOpenWorkspaceModal={() => setShowWorkspaceModal(true)}
              onOpenLogin={() => setShowLoginModal(true)}
              onNavigateTab={(tab) => setActiveTab(tab)}
              activeWorkspace={activeWorkspace}
              onOpenQrModal={() => setQrModalMode(activeUser.role === 'student' ? 'student' : 'teacher')}
              onOpenGeofenceModal={() => setShowGeofenceModal(true)}
              onOpenFaceModal={() => setShowFaceModal(true)}
              onOpenAiPredictModal={() => setShowAiPredictModal(true)}
            />

          </div>

        </div>

      </div>

      {/* MODALS & DRAWERS */}
      {qrModalMode && (
        <QrAttendanceModal
          mode={qrModalMode}
          user={activeUser}
          onClose={() => setQrModalMode(null)}
          onAttendanceMarked={refreshUserData}
        />
      )}

      {showGeofenceModal && (
        <GeofenceModal
          user={activeUser}
          onClose={() => setShowGeofenceModal(false)}
          onAttendanceMarked={refreshUserData}
        />
      )}

      {showFaceModal && (
        <FaceRecognitionModal
          user={activeUser}
          onClose={() => setShowFaceModal(false)}
          onAttendanceMarked={refreshUserData}
        />
      )}

      {showAiPredictModal && (
        <AiAnalyticsModal
          user={activeUser}
          onClose={() => setShowAiPredictModal(false)}
        />
      )}

      <AiAssistantDrawer
        user={activeUser}
        isOpen={showAiChatDrawer}
        onClose={() => setShowAiChatDrawer(false)}
        onNavigateTab={(tab) => setActiveTab(tab)}
        onOpenModal={(modal) => {
          if (modal === 'qr') setQrModalMode(activeUser.role === 'student' ? 'student' : 'teacher');
          if (modal === 'geo') setShowGeofenceModal(true);
          if (modal === 'face') setShowFaceModal(true);
          if (modal === 'ai_predict') setShowAiPredictModal(true);
        }}
      />

      {/* Floating Persistent AQVINIX AI Trigger Button */}
      {!showAiChatDrawer && (
        <button
          onClick={() => setShowAiChatDrawer(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-indigo-500 text-black font-black text-xs uppercase tracking-wider shadow-2xl shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all group font-mono border-2 border-amber-300"
          title="Open AQVINIX AI Intelligent College Assistant"
        >
          <div className="relative">
            <Sparkles className="w-4 h-4 text-black group-hover:rotate-12 transition-transform" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <span>AQVINIX AI</span>
          <span className="text-[9px] bg-black text-amber-400 font-bold px-1.5 py-0.5 rounded-full border border-amber-400/40">
            ONLINE
          </span>
        </button>
      )}

      <CommandPaletteModal
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        onSelectTab={(tabId) => setActiveTab(tabId)}
        onTriggerAction={(actionType) => {
          if (actionType === 'qr') setQrModalMode('student');
          if (actionType === 'geo') setShowGeofenceModal(true);
          if (actionType === 'face') setShowFaceModal(true);
          if (actionType === 'ai') setShowAiChatDrawer(true);
        }}
      />

      <SmartCampusAlerts
        onNavigateTab={(tab) => setActiveTab(tab)}
        onOpenModal={(modal) => {
          if (modal === 'qr') setQrModalMode('student');
          if (modal === 'geo') setShowGeofenceModal(true);
          if (modal === 'face') setShowFaceModal(true);
        }}
        soundEnabled={soundEnabled}
        onToggleSound={setSoundEnabled}
        chimeVolume={chimeVolume}
        highUrgencyOnly={highUrgencyOnly}
      />

      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        soundEnabled={soundEnabled}
        onToggleSound={setSoundEnabled}
        chimeVolume={chimeVolume}
        onChangeVolume={setChimeVolume}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        highUrgencyOnly={highUrgencyOnly}
        onToggleHighUrgencyOnly={setHighUrgencyOnly}
        lowAttendanceEmailAlerts={lowAttendanceEmailAlerts}
        onToggleLowAttendanceEmailAlerts={(val) => {
          setLowAttendanceEmailAlerts(val);
          localStorage.setItem('attendx_low_attendance_email_alerts', String(val));
        }}
        userEmail={activeUser?.email}
      />

      <AttendXAuthPortal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSelectUser={(selectedUser) => {
          setActiveUserId(selectedUser.id);
          setActiveUser(selectedUser);
          setActiveTab('overview');
        }}
        currentActiveUser={activeUser}
        onOpenWorkspaceModal={() => setShowWorkspaceModal(true)}
      />

      <CollegeWorkspaceModal
        isOpen={showWorkspaceModal}
        onClose={() => setShowWorkspaceModal(false)}
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={(ws) => {
          setActiveWorkspace(ws);
          setShowWorkspaceModal(false);
        }}
        onCreateWorkspace={(newWs) => {
          setWorkspaces(prev => [newWs, ...prev]);
        }}
      />

      <GlobalVoiceListener
        isListening={isListeningVoice}
        onToggleListening={() => setIsListeningVoice(prev => !prev)}
        activeUser={activeUser}
        onNavigateTab={(tab) => setActiveTab(tab)}
        onOpenModal={(modal) => {
          if (modal === 'qr') setQrModalMode(activeUser.role === 'student' ? 'student' : 'teacher');
          if (modal === 'geo') setShowGeofenceModal(true);
          if (modal === 'face') setShowFaceModal(true);
          if (modal === 'ai_predict') setShowAiPredictModal(true);
          if (modal === 'settings') setShowSettingsModal(true);
          if (modal === 'login') setShowLoginModal(true);
          if (modal === 'workspace') setShowWorkspaceModal(true);
          if (modal === 'command_palette') setShowCommandPalette(true);
          if (modal === 'ai_chat') setShowAiChatDrawer(true);
        }}
        onSelectRole={handleSelectRole}
        onToggleTheme={handleToggleTheme}
        soundEnabled={soundEnabled}
      />

      {/* Mobile Bottom Navigation Bar (PRD Mobile Experience) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[#0A0A0B]/95 backdrop-blur-xl border-t border-zinc-800 px-2 py-2 flex items-center justify-around font-mono text-[10px]">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'overview' ? 'text-amber-400 font-bold' : 'text-zinc-400'}`}
        >
          <span className="text-base">🏠</span>
          <span>Home</span>
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'calendar' ? 'text-amber-400 font-bold' : 'text-zinc-400'}`}
        >
          <span className="text-base">📅</span>
          <span>Calendar</span>
        </button>
        <button
          onClick={() => setShowAiChatDrawer(true)}
          className="flex flex-col items-center gap-1 text-amber-400 font-bold -mt-4 bg-amber-400/20 p-2 rounded-full border border-amber-400/40"
        >
          <span className="text-lg">✨</span>
          <span className="text-[9px]">AQENIX AI</span>
        </button>
        <button
          onClick={() => setActiveTab('timetable')}
          className={`flex flex-col items-center gap-1 ${activeTab === 'timetable' ? 'text-amber-400 font-bold' : 'text-zinc-400'}`}
        >
          <span className="text-base">🕒</span>
          <span>Schedule</span>
        </button>
        <button
          onClick={() => setShowCommandPalette(true)}
          className="flex flex-col items-center gap-1 text-zinc-400"
        >
          <span className="text-base">🔍</span>
          <span>Search</span>
        </button>
      </div>

    </div>
  );
}
