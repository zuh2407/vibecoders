import React, { useState, useEffect, useRef, useCallback } from 'react';
import LiveVideo from './widgets/LiveVideo';
import { IIMEAnalysis, LogEntry, DeviceStats } from '../types';
import { analyzeFrame } from '../services/geminiService';
import { 
  BrainCircuit, StopCircle, Activity, Zap, AlertTriangle, 
  Cpu, Mic, MicOff, Keyboard, Monitor, Brain, Eye, MessageSquare, 
  FileText, Terminal, Play, Pause, Copy, Share2, Check
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface DashboardProps {
  sessionId: string;
  onEndSession: (logs: LogEntry[], metrics: IIMEAnalysis[], transcript: string) => void;
}

const questions = [
  "Tell me about a time you failed.",
  "Explain the CAP theorem.",
  "How do you handle conflict in a team?",
  "Walk me through your last project architecture.",
  "What is the difference between TCP and UDP?"
];

const Dashboard: React.FC<DashboardProps> = ({ sessionId, onEndSession }) => {
  // Session State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [metricsHistory, setMetricsHistory] = useState<IIMEAnalysis[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState(questions[0]);
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState(false);

  // Device Monitoring State
  const [deviceStats, setDeviceStats] = useState<DeviceStats>({
    keyboardBursts: 0,
    appSwitches: 0,
    lastEvent: 'None',
    riskScore: 0
  });

  // Audio/Speech State
  const [isRecording, setIsRecording] = useState(false); // User must manually start
  const [speechPause, setSpeechPause] = useState(0);
  const [speechDuration, setSpeechDuration] = useState(0);
  const lastSpeechTime = useRef(Date.now());
  const recognitionRef = useRef<any>(null);

  // --- Helpers ---
  const addLog = (type: LogEntry['type'], message: string) => {
    setLogs(prev => [{
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      type,
      message
    }, ...prev].slice(0, 50)); 
  };

  const handleCopySessionId = () => {
      navigator.clipboard.writeText(sessionId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      addLog('INFO', 'Session ID copied to clipboard for sharing.');
  };

  // --- Effects ---

  // Timer
  useEffect(() => {
    const timer = setInterval(() => setElapsedTime(p => p + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // Device Monitoring
  useEffect(() => {
    const handleBlur = () => {
      setDeviceStats(prev => ({ ...prev, appSwitches: prev.appSwitches + 1, lastEvent: 'Focus Lost', riskScore: Math.min(100, prev.riskScore + 10) }));
      addLog('WARNING', 'Focus lost (Alt-Tab/Window Switch detected)');
    };
    
    let keys = 0;
    const handleKeyDown = () => {
      keys++;
      if (keys > 5) { // Simplified burst detection
         setDeviceStats(prev => ({ ...prev, keyboardBursts: prev.keyboardBursts + 1, lastEvent: 'Typing Burst' }));
      }
    };
    const keyReset = setInterval(() => { keys = 0; }, 1000);

    window.addEventListener('blur', handleBlur);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('keydown', handleKeyDown);
      clearInterval(keyReset);
    };
  }, []);

  // Speech Recognition (Improved for browser compatibility)
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window)) {
        addLog('SYSTEM', 'Speech API not supported in this browser.');
        return;
    }

    // @ts-ignore
    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          setTranscript(prev => prev + event.results[i][0].transcript + ' ');
          const now = Date.now();
          setSpeechPause((now - lastSpeechTime.current) / 1000);
          lastSpeechTime.current = now;
          setSpeechDuration(prev => prev + (event.results[i][0].transcript.length * 0.05));
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
    };

    recognition.onerror = (event: any) => {
        console.log("Speech API Error", event.error);
        if(event.error === 'not-allowed') {
            setIsRecording(false);
            addLog('CRITICAL', 'Microphone access denied for transcript.');
        }
    };

    recognition.onend = () => {
        // Auto restart if we are supposed to be recording
        if (isRecording) {
            try {
                recognition.start();
            } catch(e) {
                console.log("Restart logic prevented overlap");
            }
        }
    };

    recognitionRef.current = recognition;

    if (isRecording) {
        try {
             recognition.start();
             addLog('INFO', 'Live Transcript Started');
        } catch(e) {
            console.error("Already started");
        }
    } else {
        recognition.stop();
    }

    return () => {
        recognition.stop();
    }
  }, [isRecording]);


  // --- Analysis Handler ---
  const handleFrameCapture = useCallback(async (base64: string) => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeFrame(base64);
      setMetricsHistory(prev => [...prev, analysis]);
      
      if (analysis.suspicionScore > 70) addLog('CRITICAL', `High Risk: ${analysis.notes}`);
      else if (analysis.behavioralFlags.length > 0) addLog('WARNING', `Flags: ${analysis.behavioralFlags.join(', ')}`);
      
      setIsAnalyzing(false);
    } catch (e) {
      setIsAnalyzing(false);
    }
  }, [isAnalyzing]);

  const handleEndSession = () => {
      onEndSession(logs, metricsHistory, transcript);
  }


  // --- Render Helpers ---
  const formatTime = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentMetric = metricsHistory.length > 0 ? metricsHistory[metricsHistory.length - 1] : null;
  const chartData = metricsHistory.slice(-30).map((m, i) => ({
    time: i,
    risk: m.suspicionScore,
    stress: m.stressLevel
  }));

  return (
    <div className="h-screen w-full bg-[#020617] text-slate-200 font-sans overflow-hidden flex flex-col">
      
      {/* Header */}
      <header className="h-14 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-6 shrink-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500/10 p-1.5 rounded-lg border border-emerald-500/20">
            <BrainCircuit className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <h1 className="font-bold text-white tracking-wide text-sm">Clearview<span className="text-emerald-500">AI</span> <span className="text-slate-600 font-normal mx-2">|</span> <span className="text-slate-400 font-normal">Command Center</span></h1>
          </div>
        </div>
        
        {/* Invite/Session ID Button */}
        <div className="flex items-center gap-4">
             <button 
                onClick={handleCopySessionId}
                className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-emerald-500/50 text-xs text-slate-300 px-3 py-1.5 rounded-full transition-all group"
             >
                <div className="flex flex-col items-start leading-none">
                    <span className="text-[8px] text-slate-500 font-bold uppercase">Session ID</span>
                    <span className="font-mono font-bold text-white group-hover:text-emerald-400 transition-colors">{sessionId}</span>
                </div>
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-3 h-3 text-slate-500 group-hover:text-white" />}
             </button>

            <div className="flex items-center gap-4 bg-slate-900/50 px-4 py-1.5 rounded-full border border-slate-800">
                <div className="flex flex-col items-end">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Duration</span>
                    <span className="text-sm font-mono text-white">{formatTime(elapsedTime)}</span>
                </div>
                <div className="h-6 w-px bg-slate-800"></div>
                <div className="flex flex-col items-end">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">Session</span>
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> ACTIVE
                    </span>
                </div>
            </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <div className="flex-1 grid grid-cols-12 gap-0 min-h-0">
        
        {/* LEFT PANEL: Session Management (20%) */}
        <div className="col-span-3 bg-slate-950/50 border-r border-slate-800 flex flex-col min-h-0 backdrop-blur-sm">
            <div className="p-5 border-b border-slate-800">
                <h2 className="text-xs font-bold text-slate-400 uppercase mb-4 flex items-center gap-2 tracking-wider">
                    <MessageSquare className="w-3 h-3" /> Question Bank
                </h2>
                
                <div className="space-y-4">
                    <div>
                        <select 
                            className="w-full bg-slate-900 border border-slate-700 text-xs rounded-lg p-3 text-slate-300 outline-none focus:border-emerald-500 transition-all"
                            value={currentQuestion}
                            onChange={(e) => setCurrentQuestion(e.target.value)}
                        >
                            {questions.map(q => <option key={q} value={q}>{q}</option>)}
                        </select>
                    </div>
                    <button 
                        className="w-full bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2 border border-slate-700 hover:border-emerald-500/50 group"
                        onClick={() => addLog('INFO', `Question Asked: ${currentQuestion}`)}
                    >
                        <MessageSquare className="w-3 h-3 group-hover:text-emerald-400 transition-colors" /> Log Question
                    </button>
                </div>
            </div>

            <div className="p-5 flex-1 flex flex-col min-h-0 border-b border-slate-800">
                <label className="text-xs text-slate-400 uppercase font-bold mb-3 block flex items-center gap-2 tracking-wider">
                    <FileText className="w-3 h-3" /> Interviewer Notes
                </label>
                <textarea 
                    className="flex-1 w-full bg-slate-900/30 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 resize-none focus:border-emerald-500/50 focus:bg-slate-900/80 outline-none transition-all"
                    placeholder="Record key observations..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                ></textarea>
            </div>

            <div className="p-5 bg-slate-900/20">
                <h2 className="text-xs font-bold text-slate-400 uppercase mb-4 flex items-center gap-2 tracking-wider">
                    <Brain className="w-3 h-3" /> Communication Metrics
                </h2>
                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between text-[10px] text-slate-500 mb-1.5">
                            <span>Response Delay</span>
                            <span className="text-slate-300 font-mono">{speechPause.toFixed(1)}s</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 transition-all duration-700 ease-out" style={{width: `${Math.min(100, speechPause * 10)}%`}}></div>
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between text-[10px] text-slate-500 mb-1.5">
                            <span>Speech Continuity</span>
                            <span className="text-slate-300 font-mono">Normal</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 transition-all duration-700 ease-out" style={{width: `${Math.min(100, speechDuration * 1.5)}%`}}></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* CENTER PANEL: Video & Timeline (55%) */}
        <div className="col-span-6 bg-black relative flex flex-col min-h-0">
            {/* Main Video Area */}
            <div className="flex-1 p-4 flex flex-col min-h-0 relative">
                 {/* Decorative Grid Background */}
                 <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                
                <LiveVideo 
                    sessionId={sessionId}
                    onFrameCapture={handleFrameCapture}
                    isAnalyzing={isAnalyzing}
                    suspicionScore={currentMetric?.suspicionScore || 0}
                    onEndCall={handleEndSession}
                />
            </div>

            {/* Bottom Timeline */}
            <div className="h-36 bg-slate-950 border-t border-slate-800 p-4 flex flex-col">
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2 tracking-wider">
                        <Activity className="w-3 h-3" /> Real-time Risk Telemetry
                    </h3>
                    <div className="flex items-center gap-4 text-[10px]">
                         <span className="flex items-center gap-1.5 text-slate-400"><div className="w-2 h-2 bg-blue-500 rounded-full"></div> Visual Stress</span>
                         <span className="flex items-center gap-1.5 text-slate-400"><div className="w-2 h-2 bg-red-500 rounded-full"></div> Integrity Risk</span>
                    </div>
                </div>
                <div className="flex-1 w-full min-h-0 bg-slate-900/20 rounded-lg border border-slate-800/50 backdrop-blur-sm">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis dataKey="time" hide />
                            <YAxis domain={[0, 100]} hide />
                            <Tooltip 
                                contentStyle={{backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '11px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} 
                            />
                            <Area type="monotone" dataKey="risk" stroke="#ef4444" fill="url(#colorRisk)" strokeWidth={2} isAnimationActive={false} />
                            <Area type="monotone" dataKey="stress" stroke="#3b82f6" fill="url(#colorStress)" strokeWidth={2} isAnimationActive={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>

        {/* RIGHT PANEL: Analytics & Transcript (25%) */}
        <div className="col-span-3 bg-slate-950 border-l border-slate-800 flex flex-col min-h-0">
            
            {/* Gauges */}
            <div className="p-5 border-b border-slate-800 bg-gradient-to-b from-slate-900/50 to-slate-950">
                 <h2 className="text-xs font-bold text-slate-400 uppercase mb-5 flex items-center gap-2 tracking-wider">
                    <Zap className="w-3 h-3" /> Live Behavioral Matrix
                </h2>
                <div className="flex justify-between px-1 mb-4">
                    <Gauge label="Confidence" value={currentMetric?.confidenceScore || 50} color="#10b981" />
                    <Gauge label="Stress Lvl" value={currentMetric?.stressLevel || 10} color="#f59e0b" />
                    <Gauge label="AI Likeness" value={currentMetric?.aiLikenessScore || 0} color="#ef4444" />
                </div>
                <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 shadow-inner">
                    <div className="text-[10px] text-emerald-500 mb-1 uppercase font-bold flex items-center gap-1">
                        <BrainCircuit className="w-3 h-3" /> ClearviewAI Insight
                    </div>
                    <div className="text-xs text-slate-300 leading-relaxed">
                        {currentMetric?.notes || "Calibrating baseline candidate behavior..."}
                    </div>
                </div>
            </div>

            {/* Alerts Log */}
            <div className="flex-1 flex flex-col min-h-0 border-b border-slate-800">
                <div className="p-3 bg-slate-900/50 border-b border-slate-800 flex justify-between items-center backdrop-blur">
                    <h2 className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2 tracking-wider">
                        <AlertTriangle className="w-3 h-3" /> Security Logs
                    </h2>
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-bold border border-slate-700">{logs.length}</span>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar bg-slate-950/80">
                     {logs.length === 0 && <div className="text-center text-slate-700 text-[10px] mt-6 italic">System Nominal. Monitoring Active.</div>}
                     {logs.map(log => (
                        <div key={log.id} className={`text-[10px] p-2.5 rounded-md border-l-2 font-mono mb-1 animate-in fade-in slide-in-from-right-2 duration-300 ${
                            log.type === 'CRITICAL' ? 'bg-red-950/20 border-red-500 text-red-200' :
                            log.type === 'WARNING' ? 'bg-amber-950/20 border-amber-500 text-amber-200' :
                            'bg-slate-950 border-slate-700 text-slate-400'
                        }`}>
                            <span className="opacity-50 mr-2">[{new Date(log.timestamp).toLocaleTimeString([], {hour12:false, hour:'2-digit', minute:'2-digit', second:'2-digit'})}]</span>
                            {log.message}
                        </div>
                    ))}
                </div>
            </div>

            {/* Transcript */}
            <div className="h-1/3 flex flex-col min-h-0 bg-slate-900/20">
                <div className="p-3 border-b border-slate-800 flex justify-between items-center">
                    <h2 className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2 tracking-wider">
                        <Terminal className="w-3 h-3" /> Live Transcript
                    </h2>
                    <button 
                        onClick={() => setIsRecording(!isRecording)}
                        className={`text-[10px] flex items-center gap-1 px-2 py-1 rounded uppercase font-bold transition-colors ${isRecording ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20' : 'text-slate-500 bg-slate-800 border border-slate-700'}`}
                    >
                        {isRecording ? <><Mic className="w-3 h-3 animate-pulse" /> On</> : <><MicOff className="w-3 h-3" /> Off</>}
                    </button>
                </div>
                <div className="flex-1 p-4 overflow-y-auto font-mono text-[10px] text-slate-400 leading-relaxed custom-scrollbar bg-slate-950">
                    {transcript || <span className="text-slate-600 italic flex items-center gap-2"><div className="w-2 h-2 bg-slate-700 rounded-full"></div> Waiting for speech input... (Toggle Mic ON)</span>}
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

const Gauge = ({ label, value, color }: { label: string, value: number, color: string }) => (
    <div className="flex flex-col items-center gap-2">
        <div className="relative w-14 h-14 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
                <circle cx="28" cy="28" r="22" stroke="#1e293b" strokeWidth="4" fill="none" />
                <circle cx="28" cy="28" r="22" stroke={color} strokeWidth="4" fill="none" strokeDasharray="138" strokeDashoffset={138 - (value * 1.38)} strokeLinecap="round" className="transition-all duration-700 ease-out" />
            </svg>
            <span className="absolute text-xs font-bold text-slate-200">{Math.round(value)}%</span>
        </div>
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{label}</span>
    </div>
);

export default Dashboard;