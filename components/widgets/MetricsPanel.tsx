import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { IIMEAnalysis } from '../../types';
import { Activity, BrainCircuit, Eye, AlertTriangle } from 'lucide-react';

interface MetricsPanelProps {
  history: IIMEAnalysis[];
  current: IIMEAnalysis | null;
}

const MetricsPanel: React.FC<MetricsPanelProps> = ({ history, current }) => {
  const data = history.slice(-20).map((h, i) => ({
    time: i,
    suspicion: h.suspicionScore,
    stress: h.stressLevel,
    ai: h.aiLikenessScore
  }));

  if (!current) return <div className="text-slate-500 p-4">Waiting for data stream...</div>;

  return (
    <div className="grid grid-cols-1 gap-4">
      {/* Top Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
            <div className="text-slate-400 text-xs mb-1 flex items-center gap-2">
                <Activity className="w-3 h-3" /> STRESS LEVEL
            </div>
            <div className={`text-2xl font-bold ${current.stressLevel > 60 ? 'text-orange-400' : 'text-slate-200'}`}>
                {current.stressLevel}%
            </div>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
            <div className="text-slate-400 text-xs mb-1 flex items-center gap-2">
                <BrainCircuit className="w-3 h-3" /> AI LIKENESS
            </div>
            <div className={`text-2xl font-bold ${current.aiLikenessScore > 50 ? 'text-red-400' : 'text-slate-200'}`}>
                {current.aiLikenessScore}%
            </div>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
            <div className="text-slate-400 text-xs mb-1 flex items-center gap-2">
                <Eye className="w-3 h-3" /> GAZE
            </div>
            <div className={`text-xl font-bold uppercase ${current.gazeDirection !== 'center' ? 'text-yellow-400' : 'text-emerald-400'}`}>
                {current.gazeDirection.replace('off-screen-', '')}
            </div>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
            <div className="text-slate-400 text-xs mb-1 flex items-center gap-2">
                <AlertTriangle className="w-3 h-3" /> FLAGS
            </div>
            <div className="text-2xl font-bold text-slate-200">
                {current.behavioralFlags.length}
            </div>
        </div>
      </div>

      {/* Main Chart */}
      <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 h-64">
        <h3 className="text-xs font-bold text-slate-400 mb-4 uppercase tracking-wider">Real-time Integrity Monitor</h3>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorSuspicion" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="time" hide />
            <YAxis domain={[0, 100]} stroke="#64748b" tick={{fontSize: 10}} />
            <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} 
                itemStyle={{ fontSize: 12 }}
            />
            <Area type="monotone" dataKey="suspicion" stroke="#ef4444" fillOpacity={1} fill="url(#colorSuspicion)" strokeWidth={2} name="Suspicion" />
            <Area type="monotone" dataKey="stress" stroke="#f59e0b" fillOpacity={1} fill="url(#colorStress)" strokeWidth={2} name="Stress" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MetricsPanel;