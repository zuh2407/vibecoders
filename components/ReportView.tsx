import React, { useState } from 'react';
import { LogEntry, IIMEAnalysis } from '../types';
import { FileText, ShieldCheck, ShieldAlert, RefreshCw, Download, Copy, Check, BrainCircuit, Activity, AlertTriangle, List, Clock, MicOff } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ReportViewProps {
  sessionId: string;
  logs: LogEntry[];
  metrics: IIMEAnalysis[];
  transcript: string;
  onRestart: () => void;
}

const ReportView: React.FC<ReportViewProps> = ({ sessionId, logs, metrics, transcript, onRestart }) => {
  const [copied, setCopied] = useState(false);

  // Calculate metrics
  const avgSuspicion = metrics.reduce((acc, curr) => acc + curr.suspicionScore, 0) / (metrics.length || 1);
  const avgStress = metrics.reduce((acc, curr) => acc + curr.stressLevel, 0) / (metrics.length || 1);
  const riskLevel = avgSuspicion > 60 ? 'HIGH' : avgSuspicion > 30 ? 'MEDIUM' : 'LOW';
  const alertCount = logs.filter(l => l.type === 'WARNING' || l.type === 'CRITICAL').length;

  // Prepare Chart Data
  const chartData = metrics.map((m, i) => ({
      time: new Date(m.timestamp).toLocaleTimeString([], {minute: '2-digit', second: '2-digit'}),
      suspicion: m.suspicionScore,
      stress: m.stressLevel,
      confidence: m.confidenceScore
  }));

  const handleCopyId = () => {
      navigator.clipboard.writeText(sessionId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex flex-col print:bg-white print:text-black">
      
      {/* Global Print Styles */}
      <style>{`
        @media print {
            @page { margin: 1cm; size: landscape; }
            body { background: white !important; color: black !important; -webkit-print-color-adjust: exact; }
            .no-print { display: none !important; }
            .print-only { display: block !important; }
            .print-border { border: 1px solid #e2e8f0 !important; }
            .print-text-black * { color: #000 !important; }
            .print-bg-white { background: white !important; }
            .break-inside-avoid { break-inside: avoid; }
            /* Hide scrollbars in print */
            ::-webkit-scrollbar { display: none; }
        }
      `}</style>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar print:overflow-visible print:p-0">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-6 print:border-slate-200">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20 print:border-emerald-500">
                        <BrainCircuit className="w-8 h-8 text-emerald-500 print:text-emerald-700" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight print:text-black">Clearview<span className="text-emerald-500 print:text-black">AI</span> Session Report</h1>
                        <div className="flex items-center gap-3 mt-1">
                             <p className="text-slate-500 font-mono text-sm print:text-slate-600">ID: {sessionId}</p>
                             <button onClick={handleCopyId} className="no-print text-slate-600 hover:text-white transition-colors">
                                {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                             </button>
                        </div>
                    </div>
                </div>
                <div className="text-right print:text-left">
                    <div className="text-sm text-slate-500 font-medium uppercase tracking-wider print:text-slate-600">Date Generated</div>
                    <div className="text-lg font-bold text-slate-300 print:text-black">{new Date().toLocaleDateString()} <span className="text-slate-600 text-sm font-normal mx-1">|</span> {new Date().toLocaleTimeString()}</div>
                </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3 break-inside-avoid">
                <div className={`p-6 rounded-2xl border backdrop-blur-sm print:border-slate-300 print:bg-white ${
                    riskLevel === 'HIGH' ? 'bg-red-950/20 border-red-500/30' : 
                    riskLevel === 'MEDIUM' ? 'bg-amber-950/20 border-amber-500/30' : 
                    'bg-emerald-950/20 border-emerald-500/30'
                }`}>
                    <div className="flex items-center gap-3 mb-2">
                        {riskLevel === 'HIGH' ? <ShieldAlert className="w-5 h-5 text-red-400" /> : <ShieldCheck className="w-5 h-5 text-emerald-400" />}
                        <span className="text-xs font-bold uppercase tracking-widest opacity-70 print:text-black">Integrity Status</span>
                    </div>
                    <div className={`text-4xl font-bold ${
                         riskLevel === 'HIGH' ? 'text-red-400' : 
                         riskLevel === 'MEDIUM' ? 'text-amber-400' : 
                         'text-emerald-400'
                    } print:text-black`}>{riskLevel} RISK</div>
                    <div className="mt-2 text-sm opacity-60 print:text-black">Based on {metrics.length} analysis frames</div>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl print:bg-white print:border-slate-300">
                    <div className="flex items-center gap-3 mb-2">
                        <AlertTriangle className="w-5 h-5 text-orange-400" />
                        <span className="text-xs font-bold uppercase tracking-widest text-slate-500 print:text-black">System Flags</span>
                    </div>
                    <div className="text-4xl font-bold text-white print:text-black">{alertCount}</div>
                    <div className="text-xs text-slate-500 mt-1 print:text-slate-600">Behavioral & Device Anomalies</div>
                </div>

                <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl print:bg-white print:border-slate-300">
                    <div className="flex items-center gap-3 mb-2">
                        <Activity className="w-5 h-5 text-blue-400" />
                        <span className="text-xs font-bold uppercase tracking-widest text-slate-500 print:text-black">Avg Stress Level</span>
                    </div>
                    <div className="text-4xl font-bold text-white print:text-black">{Math.round(avgStress)}%</div>
                    <div className="text-xs text-slate-500 mt-1 print:text-slate-600">Visual tension & hesitation</div>
                </div>
            </div>

            {/* Chart Section */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 print:bg-white print:border-slate-200 break-inside-avoid">
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2 print:text-black border-b border-slate-800/50 pb-2 print:border-slate-200">
                    <Activity className="w-4 h-4" /> Behavioral Timeline
                </h2>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorSuspicion" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                            <XAxis dataKey="time" tick={{fontSize: 10}} stroke="#475569" />
                            <YAxis domain={[0, 100]} hide />
                            <Tooltip 
                                contentStyle={{backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', fontSize: '11px', color: '#fff'}} 
                            />
                            <Area type="monotone" dataKey="suspicion" stroke="#ef4444" fill="url(#colorSuspicion)" strokeWidth={2} name="Integrity Risk" isAnimationActive={false} />
                            <Area type="monotone" dataKey="stress" stroke="#3b82f6" fill="url(#colorStress)" strokeWidth={2} name="Stress Level" isAnimationActive={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Bottom Section: Transcript & Logs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:block">
                
                {/* Logs Column */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 h-[500px] flex flex-col print:bg-white print:border-slate-200 print:h-auto break-inside-avoid print:mb-6">
                     <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2 print:text-black border-b border-slate-800/50 pb-2 print:border-slate-200">
                        <List className="w-4 h-4" /> Event Log
                    </h2>
                    <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar print:overflow-visible">
                        {logs.length === 0 && <div className="text-slate-500 text-xs italic p-4 text-center">No significant events recorded.</div>}
                        {logs.map(log => (
                            <div key={log.id} className={`text-xs p-3 rounded-lg border font-mono flex gap-3 print:border-gray-300 print:text-black items-start ${
                                log.type === 'CRITICAL' ? 'bg-red-950/10 border-red-500/20 text-red-200' :
                                log.type === 'WARNING' ? 'bg-amber-950/10 border-amber-500/20 text-amber-200' :
                                'bg-slate-950/30 border-slate-800 text-slate-400'
                            }`}>
                                <div className="flex items-center gap-1 opacity-50 shrink-0 mt-0.5">
                                    <Clock className="w-3 h-3" />
                                    <span>{new Date(log.timestamp).toLocaleTimeString([], {hour12: false, hour:'2-digit', minute:'2-digit', second:'2-digit'})}</span>
                                </div>
                                <span className="leading-relaxed">{log.message}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Transcript Column */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 h-[500px] flex flex-col print:bg-white print:border-slate-200 print:h-auto print:mb-6 break-inside-avoid">
                    <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2 print:text-black border-b border-slate-800/50 pb-2 print:border-slate-200">
                        <FileText className="w-4 h-4" /> Session Transcript
                    </h2>
                    <div className="flex-1 overflow-y-auto font-mono text-xs text-slate-400 leading-relaxed bg-slate-950/50 p-4 rounded-xl border border-slate-800/50 custom-scrollbar print:bg-gray-50 print:text-black print:border-slate-200 print:overflow-visible">
                        {transcript ? transcript : <div className="h-full flex flex-col items-center justify-center text-slate-600 italic gap-2"><MicOff className="w-6 h-6 opacity-50"/> No speech data recorded during this session.</div>}
                    </div>
                </div>

            </div>

          </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="border-t border-slate-800 bg-slate-900/80 backdrop-blur p-6 no-print shrink-0 sticky bottom-0 z-50">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div className="text-sm text-slate-500">
                  Session ID: <span className="text-slate-300 font-mono">{sessionId}</span>
              </div>
              <div>
                  <button 
                      onClick={onRestart} 
                      className="px-8 py-3 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-900/20 flex items-center gap-2"
                  >
                      <RefreshCw className="w-4 h-4" /> Start New Session
                  </button>
              </div>
          </div>
      </div>

    </div>
  );
};

export default ReportView;