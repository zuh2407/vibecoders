import React, { useState } from 'react';
import { BrainCircuit, Video, Briefcase, User, ArrowRight, CheckCircle, Lock, Fingerprint, Sparkles } from 'lucide-react';
import { UserRole } from '../types';

interface LandingProps {
  onStart: (role: UserRole, sessionId: string) => void;
}

const Landing: React.FC<LandingProps> = ({ onStart }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(null);
  const [step, setStep] = useState(0); // 0: Select, 1: Inputs, 2: Hardware Check
  
  // Form States
  const [email, setEmail] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [sessionId, setSessionId] = useState('DEMO-8X92'); // Pre-filled default
  const [generatedId, setGeneratedId] = useState('');
  const [error, setError] = useState('');

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setStep(1);
    setError('');
    if (role === 'INTERVIEWER') {
        // Generate a random Session ID for the interviewer immediately
        const newId = Math.random().toString(36).substring(2, 6).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
        setGeneratedId(newId);
    }
  };

  const handleInterviewerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
        setError('Please enter a valid work email.');
        return;
    }
    if (accessCode !== 'admin123') {
        setError('Invalid Access Code. Try "admin123".');
        return;
    }
    startHardwareCheck();
  };

  const handleCandidateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sessionId.length < 4) {
        setError('Invalid Session ID.');
        return;
    }
    startHardwareCheck();
  };

  const startHardwareCheck = () => {
    setStep(2);
    // Determine which ID to pass: Generated (for Interviewer) or Entered (for Candidate)
    const finalSessionId = selectedRole === 'INTERVIEWER' ? generatedId : sessionId;
    setTimeout(() => onStart(selectedRole, finalSessionId), 2500);
  };

  const reset = () => {
    setStep(0);
    setSelectedRole(null);
    setEmail('');
    setAccessCode('');
    setSessionId('DEMO-8X92');
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
        
        {/* Branding */}
        <div className="absolute top-8 left-8 flex items-center gap-3 z-50">
            <div className="bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20 backdrop-blur-sm">
                <BrainCircuit className="w-6 h-6 text-emerald-500" />
            </div>
            <div className="text-xl font-bold text-white tracking-tight">Clearview<span className="text-emerald-400">AI</span></div>
        </div>

        {/* Background FX */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-emerald-900/20 rounded-full blur-[120px] animate-pulse-slow"></div>
            <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-900/20 rounded-full blur-[120px]"></div>
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
        </div>

        <div className="max-w-6xl w-full z-10">
            
            {step === 0 && (
                <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-6">
                        <Sparkles className="w-3 h-3" /> Intelligence Engine v2.5
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-tight">
                        The Future of <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Integrity & Insight</span>
                    </h1>
                    <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
                        ClearviewAI ensures fair, secure, and insightful interviews using advanced biometric analysis and real-time behavioral monitoring.
                    </p>
                </div>
            )}

            {/* ROLE SELECTION */}
            {step === 0 && (
                <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                    {/* Interviewer Card */}
                    <div 
                        onClick={() => handleRoleSelect('INTERVIEWER')}
                        className="group bg-slate-900/40 hover:bg-slate-800/60 border border-slate-800 hover:border-emerald-500/50 rounded-3xl p-8 cursor-pointer transition-all duration-300 hover:-translate-y-1 backdrop-blur-md relative overflow-hidden"
                    >
                        <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-500/20 transition-colors border border-emerald-500/20">
                            <Briefcase className="w-7 h-7 text-emerald-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-3">For Interviewers</h3>
                        <p className="text-slate-400 mb-8 text-sm leading-relaxed">
                            Launch the Command Center. Monitor candidate metrics, detect anomalies, and generate forensic reports.
                        </p>
                        <div className="flex items-center text-emerald-400 font-bold text-sm group-hover:gap-2 transition-all">
                            Access Dashboard <ArrowRight className="w-4 h-4 ml-2" />
                        </div>
                    </div>

                    {/* Candidate Card */}
                    <div 
                        onClick={() => handleRoleSelect('CANDIDATE')}
                        className="group bg-slate-900/40 hover:bg-slate-800/60 border border-slate-800 hover:border-blue-500/50 rounded-3xl p-8 cursor-pointer transition-all duration-300 hover:-translate-y-1 backdrop-blur-md relative overflow-hidden"
                    >
                        <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-500/20 transition-colors border border-blue-500/20">
                            <User className="w-7 h-7 text-blue-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-3">For Candidates</h3>
                        <p className="text-slate-400 mb-8 text-sm leading-relaxed">
                            Join your secure session. Our lightweight agent ensures a smooth, verified interview experience.
                        </p>
                        <div className="flex items-center text-blue-400 font-bold text-sm group-hover:gap-2 transition-all">
                            Join Session <ArrowRight className="w-4 h-4 ml-2" />
                        </div>
                    </div>
                </div>
            )}

            {/* INPUT FORMS */}
            {step === 1 && (
                <div className="max-w-md mx-auto bg-slate-900/80 border border-slate-800 rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-300 backdrop-blur-xl">
                    <button onClick={reset} className="text-xs text-slate-500 hover:text-white mb-6 flex items-center gap-1">
                        ← Back
                    </button>
                    
                    {selectedRole === 'INTERVIEWER' ? (
                        <form onSubmit={handleInterviewerSubmit}>
                            <div className="mb-6">
                                <h2 className="text-2xl font-bold text-white mb-1">Dashboard Login</h2>
                                <p className="text-sm text-slate-400">Enter your credentials to access ClearviewAI.</p>
                            </div>
                            
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Work Email</label>
                                    <input 
                                        type="email" 
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-sm text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
                                        placeholder="recruiter@company.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Access Code</label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                                        <input 
                                            type="password" 
                                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3.5 text-sm text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"
                                            placeholder="••••••••"
                                            value={accessCode}
                                            onChange={(e) => setAccessCode(e.target.value)}
                                        />
                                    </div>
                                    <p className="text-[11px] text-slate-500 mt-2 text-right">Use code <span className="font-mono text-emerald-400 font-bold">admin123</span> for demo</p>
                                </div>
                            </div>

                            {error && <div className="mt-6 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 flex items-center gap-2"><div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div>{error}</div>}

                            <button type="submit" className="w-full mt-6 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20">
                                Launch Dashboard <ArrowRight className="w-4 h-4" />
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleCandidateSubmit}>
                             <div className="mb-8">
                                <h2 className="text-2xl font-bold text-white mb-1">Join Interview</h2>
                                <p className="text-sm text-slate-400">Enter your details to connect.</p>
                            </div>
                            
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Full Name</label>
                                    <input 
                                        type="text" 
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-sm text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Session ID</label>
                                    <div className="relative">
                                        <Fingerprint className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                                        <input 
                                            type="text" 
                                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3.5 text-sm text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all font-mono uppercase tracking-wider"
                                            placeholder="XXXX-XXXX"
                                            value={sessionId}
                                            onChange={(e) => setSessionId(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            {error && <div className="mt-6 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400">{error}</div>}

                            <button type="submit" className="w-full mt-6 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20">
                                Connect Camera <ArrowRight className="w-4 h-4" />
                            </button>
                        </form>
                    )}
                </div>
            )}

            {/* HARDWARE CHECK STEP */}
            {step === 2 && (
                <div className="max-w-md mx-auto text-center space-y-8 animate-in fade-in duration-500">
                    <div className="relative w-24 h-24 mx-auto">
                        <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
                        <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                        <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 text-emerald-500" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-2">Establishing Secure Link</h2>
                        <p className="text-slate-400">ClearviewAI is verifying hardware and network environment...</p>
                    </div>
                    <div className="bg-slate-900/80 rounded-xl p-6 text-left space-y-4 border border-slate-800">
                        <CheckItem label="Camera Feed Encrypted" delay={500} />
                        <CheckItem label="Microphone Noise Gate" delay={1200} />
                        <CheckItem label="Anti-Cheat Protocol Active" delay={2000} />
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

const CheckItem = ({ label, delay }: { label: string, delay: number }) => {
    const [checked, setChecked] = useState(false);
    React.useEffect(() => {
        const t = setTimeout(() => setChecked(true), delay);
        return () => clearTimeout(t);
    }, [delay]);

    return (
        <div className={`flex items-center gap-4 transition-opacity duration-500 ${checked ? 'opacity-100' : 'opacity-40'}`}>
            <CheckCircle className={`w-5 h-5 ${checked ? 'text-emerald-400' : 'text-slate-600'}`} />
            <span className="text-sm font-medium text-slate-200">{label}</span>
        </div>
    );
}

export default Landing;