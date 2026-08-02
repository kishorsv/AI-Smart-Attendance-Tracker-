import React, { useState } from 'react';
import {
  Building2,
  Globe,
  Plus,
  CheckCircle2,
  ShieldCheck,
  Copy,
  QrCode,
  Users,
  Sparkles,
  ArrowRight,
  MapPin,
  Mail,
  Phone,
  School,
  Lock,
  Layers,
  FileSpreadsheet,
  Check,
  ExternalLink
} from 'lucide-react';
import { CollegeWorkspace } from '../types';

interface CollegeWorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaces: CollegeWorkspace[];
  activeWorkspace: CollegeWorkspace;
  onSelectWorkspace: (workspace: CollegeWorkspace) => void;
  onCreateWorkspace: (newWorkspace: CollegeWorkspace) => void;
}

export const CollegeWorkspaceModal: React.FC<CollegeWorkspaceModalProps> = ({
  isOpen,
  onClose,
  workspaces,
  activeWorkspace,
  onSelectWorkspace,
  onCreateWorkspace
}) => {
  const [activeTab, setActiveTab] = useState<'switcher' | 'register' | 'invites' | 'campuses'>('switcher');

  // Form Registration State
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    subdomain: '',
    logo: 'https://images.unsplash.com/photo-1562774053-701939374585?w=120&auto=format&fit=crop&q=80',
    university: '',
    type: 'Autonomous' as 'Government' | 'Private' | 'Deemed' | 'Autonomous',
    principalName: '',
    registrarEmail: '',
    officePhone: '',
    city: '',
    state: '',
    country: 'United States',
    departmentsStr: 'Computer Science, Electronics & Comm, Mechanical, Data Science & AI',
    superAdminEmail: ''
  });

  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const depts = formData.departmentsStr.split(',').map(d => d.trim()).filter(Boolean);
    const sub = formData.subdomain.toLowerCase().replace(/[^a-z0-9]/g, '') || 'college';
    
    const newWs: CollegeWorkspace = {
      id: `col_${Date.now()}`,
      name: formData.name || 'New University Institute',
      code: formData.code.toUpperCase() || 'UNIV',
      subdomain: sub,
      logo: formData.logo,
      university: formData.university || 'Global Accreditation Board',
      type: formData.type,
      principalName: formData.principalName || 'Dr. Administrator',
      registrarEmail: formData.registrarEmail || 'registrar@university.edu',
      officePhone: formData.officePhone || '+1 (555) 000-1122',
      city: formData.city || 'Tech City',
      state: formData.state || 'California',
      country: formData.country,
      campuses: [
        { id: `cam_${Date.now()}`, name: 'Main Campus', city: formData.city || 'Tech City', studentCount: 0 }
      ],
      departments: depts.length ? depts : ['Computer Science', 'Information Technology'],
      inviteCode: `${formData.code || 'UNIV'}-JOIN-${Math.floor(1000 + Math.random() * 9000)}`,
      superAdminEmail: formData.superAdminEmail || 'admin@university.edu',
      verified: true,
      createdAt: new Date().toISOString().split('T')[0]
    };

    onCreateWorkspace(newWs);
    onSelectWorkspace(newWs);
    setActiveTab('switcher');
    setStep(1);
  };

  const currentInviteUrl = `https://${activeWorkspace.subdomain}.attendx.platform.com/join?code=${activeWorkspace.inviteCode}`;

  const copyInviteToClipboard = () => {
    navigator.clipboard.writeText(currentInviteUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-3xl rounded-3xl bg-[#0A0A0B] border border-zinc-800 p-6 space-y-6 text-white max-h-[90vh] overflow-y-auto relative shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-amber-400">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
                  MULTI-TENANT PLATFORM
                </span>
                <span className="text-xs font-mono text-zinc-500">100% DATA ISOLATED</span>
              </div>
              <h2 className="text-xl font-bold font-mono text-white mt-0.5">
                COLLEGE WORKSPACE HUB
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-500 hover:text-white hover:bg-zinc-900 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-zinc-800 font-mono text-xs gap-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('switcher')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'switcher'
                ? 'border-white text-white font-bold'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Layers className="w-4 h-4" /> Active Workspaces ({workspaces.length})
          </button>

          <button
            onClick={() => setActiveTab('register')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'register'
                ? 'border-white text-white font-bold'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Plus className="w-4 h-4 text-emerald-400" /> Register New College
          </button>

          <button
            onClick={() => setActiveTab('invites')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'invites'
                ? 'border-white text-white font-bold'
                : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <QrCode className="w-4 h-4 text-amber-400" /> Invitation & QR Codes
          </button>
        </div>

        {/* TAB 1: WORKSPACE SWITCHER */}
        {activeTab === 'switcher' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2 text-zinc-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Tenant Isolation Engine: Active & Enforced</span>
              </div>
              <div className="text-zinc-500">Each workspace runs with independent databases & encryption.</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workspaces.map((ws) => {
                const isActive = ws.id === activeWorkspace.id;
                return (
                  <div
                    key={ws.id}
                    onClick={() => onSelectWorkspace(ws)}
                    className={`p-5 rounded-3xl border transition-all cursor-pointer space-y-3 relative ${
                      isActive
                        ? 'bg-zinc-900/90 border-amber-400 shadow-xl shadow-amber-500/5'
                        : 'bg-[#020203] border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={ws.logo}
                          alt={ws.name}
                          className="w-12 h-12 rounded-2xl object-cover border border-zinc-800"
                        />
                        <div>
                          <div className="text-xs font-mono font-bold text-white flex items-center gap-2">
                            {ws.name}
                            {isActive && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            )}
                          </div>
                          <div className="text-[10px] font-mono text-amber-400">
                            {ws.subdomain}.attendx.platform.com
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="text-[11px] text-zinc-400 font-mono space-y-1">
                      <div><span className="text-zinc-600">University:</span> {ws.university}</div>
                      <div><span className="text-zinc-600">Location:</span> {ws.city}, {ws.state}</div>
                      <div><span className="text-zinc-600">Campuses:</span> {ws.campuses.length} Active Nodes</div>
                    </div>

                    <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[10px] font-mono">
                      <span className="px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
                        {ws.type}
                      </span>
                      <span className="text-zinc-500 flex items-center gap-1">
                        <Users className="w-3 h-3 text-sky-400" /> Code: {ws.code}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: REGISTER NEW COLLEGE WIZARD */}
        {activeTab === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-6 animate-in fade-in duration-200">
            {/* Step Indicators */}
            <div className="flex items-center justify-between font-mono text-xs border-b border-zinc-800 pb-3">
              <div className={`flex items-center gap-2 ${step === 1 ? 'text-amber-400 font-bold' : 'text-zinc-500'}`}>
                <span className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-[10px]">1</span>
                Basic Info
              </div>
              <div className={`flex items-center gap-2 ${step === 2 ? 'text-amber-400 font-bold' : 'text-zinc-500'}`}>
                <span className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-[10px]">2</span>
                Contact & Admin
              </div>
              <div className={`flex items-center gap-2 ${step === 3 ? 'text-amber-400 font-bold' : 'text-zinc-500'}`}>
                <span className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-[10px]">3</span>
                Departments
              </div>
              <div className={`flex items-center gap-2 ${step === 4 ? 'text-amber-400 font-bold' : 'text-zinc-500'}`}>
                <span className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-[10px]">4</span>
                Workspace URL
              </div>
            </div>

            {/* STEP 1 */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">College Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Oxford Institute of Technology"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">College Code *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. OXFTECH"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono uppercase"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Affiliated University</label>
                    <input
                      type="text"
                      placeholder="e.g. National Technical Board"
                      value={formData.university}
                      onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Institution Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                      className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                    >
                      <option value="Autonomous">Autonomous</option>
                      <option value="Government">Government</option>
                      <option value="Private">Private</option>
                      <option value="Deemed">Deemed University</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase font-mono tracking-wider hover:bg-zinc-200 transition-all flex items-center gap-2"
                  >
                    Next: Contact & Admin <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Principal Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Dr. Arthur Pendelton"
                      value={formData.principalName}
                      onChange={(e) => setFormData({ ...formData, principalName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Super Admin Official Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. admin@oxfordtech.edu"
                      value={formData.superAdminEmail}
                      onChange={(e) => setFormData({ ...formData, superAdminEmail: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">City</label>
                    <input
                      type="text"
                      placeholder="San Jose"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">State</label>
                    <input
                      type="text"
                      placeholder="California"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">Office Phone</label>
                    <input
                      type="text"
                      placeholder="+1 (555) 019-2831"
                      value={formData.officePhone}
                      onChange={(e) => setFormData({ ...formData, officePhone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2 rounded-xl bg-zinc-900 text-zinc-300 hover:text-white font-mono text-xs"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase font-mono tracking-wider hover:bg-zinc-200 transition-all flex items-center gap-2"
                  >
                    Next: Academic Structure <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                    Departments (Comma Separated)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.departmentsStr}
                    onChange={(e) => setFormData({ ...formData, departmentsStr: e.target.value })}
                    className="w-full p-3 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                  <div className="text-[10px] text-zinc-500 font-mono mt-1">
                    Each department receives its own isolated timetable, student roster, and faculty roster.
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-4 py-2 rounded-xl bg-zinc-900 text-zinc-300 hover:text-white font-mono text-xs"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs uppercase font-mono tracking-wider hover:bg-zinc-200 transition-all flex items-center gap-2"
                  >
                    Next: Domain Subdomain <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-zinc-400 uppercase mb-1">
                    Choose Dedicated Workspace Subdomain *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      placeholder="e.g. oxfordtech"
                      value={formData.subdomain}
                      onChange={(e) => setFormData({ ...formData, subdomain: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#020203] border border-zinc-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono text-right"
                    />
                    <span className="text-xs font-mono text-amber-400 font-bold shrink-0">
                      .attendx.platform.com
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#020203] border border-zinc-800 space-y-2 text-xs font-mono">
                  <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> AI INSTANT WORKSPACE INITIALIZATION READY
                  </div>
                  <div className="text-zinc-400">
                    Clicking provision will construct your college's isolated tenant database, Super Admin credentials, and invitation link instantly.
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-4 py-2 rounded-xl bg-zinc-900 text-zinc-300 hover:text-white font-mono text-xs"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-emerald-400 text-black font-bold text-xs uppercase font-mono tracking-wider hover:bg-emerald-300 transition-all shadow-xl flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Provision College Workspace
                  </button>
                </div>
              </div>
            )}

          </form>
        )}

        {/* TAB 3: INVITATION & QR CODE HUB */}
        {activeTab === 'invites' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="p-5 rounded-3xl bg-[#020203] border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-amber-400 font-bold uppercase tracking-wider flex items-center gap-2">
                  <Globe className="w-4 h-4" /> Active College Workspace: {activeWorkspace.name}
                </span>
                <span className="text-zinc-500">{activeWorkspace.subdomain}.attendx.platform.com</span>
              </div>

              {/* Shareable Invite URL */}
              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-zinc-400 uppercase">
                  Student Registration Invite Link
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={currentInviteUrl}
                    className="w-full px-3 py-2 rounded-xl bg-[#0A0A0B] border border-zinc-800 text-xs font-mono text-zinc-300 select-all focus:outline-none"
                  />
                  <button
                    onClick={copyInviteToClipboard}
                    className="px-4 py-2 rounded-xl bg-white text-black font-bold text-xs font-mono uppercase tracking-wider hover:bg-zinc-200 transition-all shrink-0 flex items-center gap-1.5"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    {copiedLink ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>

            {/* QR Code & Enrollment Methods */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
              
              {/* QR Code Card */}
              <div className="p-5 rounded-3xl bg-[#020203] border border-zinc-800 text-center space-y-3">
                <div className="text-sm font-bold text-white">STUDENT POSTER QR CODE</div>
                <div className="text-[10px] text-zinc-400">Display on campus orientation posters for instant enrollment</div>
                
                <div className="p-4 bg-white rounded-2xl w-40 h-40 mx-auto flex items-center justify-center border border-zinc-300 shadow-xl">
                  <QrCode className="w-32 h-32 text-black" />
                </div>

                <div className="text-[10px] text-amber-400 font-bold">Invite Code: {activeWorkspace.inviteCode}</div>
                <button
                  onClick={() => alert('Student Orientation Poster QR downloaded as PNG.')}
                  className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white transition-all text-[11px]"
                >
                  Download Printable Poster PDF
                </button>
              </div>

              {/* Bulk CSV Enrollment */}
              <div className="p-5 rounded-3xl bg-[#020203] border border-zinc-800 space-y-3">
                <div className="text-sm font-bold text-white flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> BULK CSV ENROLLMENT
                </div>
                <div className="text-[10px] text-zinc-400">
                  Directly upload faculty or student master roster CSV sheets to auto-assign accounts.
                </div>

                <div className="p-4 rounded-2xl border border-dashed border-zinc-800 text-center space-y-2 bg-[#0A0A0B]">
                  <FileSpreadsheet className="w-6 h-6 text-zinc-500 mx-auto" />
                  <div className="text-[10px] text-zinc-400">Drag & drop student_roster.csv file here</div>
                  <button
                    onClick={() => alert('Demo: Uploaded 120 student records to ' + activeWorkspace.name)}
                    className="px-3 py-1.5 rounded-lg bg-white text-black font-bold text-[10px] uppercase"
                  >
                    Select CSV File
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
