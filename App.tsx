import React, { useState } from 'react';
import Landing from './components/Landing';
import Dashboard from './components/Dashboard';
import ReportView from './components/ReportView';
import CandidateClient from './components/CandidateClient';
import { SessionState, LogEntry, IIMEAnalysis, UserRole } from './types';

const App: React.FC = () => {
  const [sessionState, setSessionState] = useState<SessionState>(SessionState.LANDING);
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [sessionId, setSessionId] = useState<string>("");
  
  const [sessionLogs, setSessionLogs] = useState<LogEntry[]>([]);
  const [sessionMetrics, setSessionMetrics] = useState<IIMEAnalysis[]>([]);
  const [sessionTranscript, setSessionTranscript] = useState<string>("");

  const startSession = (role: UserRole, id: string) => {
    setUserRole(role);
    setSessionId(id);
    setSessionState(SessionState.LIVE);
  };

  const endSession = (logs: LogEntry[], metrics: IIMEAnalysis[], transcript: string) => {
    setSessionLogs(logs);
    setSessionMetrics(metrics);
    setSessionTranscript(transcript);
    setSessionState(SessionState.REPORT);
  };

  const restartSession = () => {
    setSessionState(SessionState.LANDING);
    setSessionLogs([]);
    setSessionMetrics([]);
    setSessionTranscript("");
    setUserRole(null);
    setSessionId("");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {sessionState === SessionState.LANDING && (
        <Landing onStart={startSession} />
      )}
      
      {sessionState === SessionState.LIVE && (
        <>
            {userRole === 'INTERVIEWER' ? (
                <Dashboard sessionId={sessionId} onEndSession={endSession} />
            ) : (
                <CandidateClient sessionId={sessionId} onLeave={restartSession} />
            )}
        </>
      )}
      
      {sessionState === SessionState.REPORT && (
        <ReportView 
            sessionId={sessionId}
            logs={sessionLogs} 
            metrics={sessionMetrics} 
            transcript={sessionTranscript}
            onRestart={restartSession} 
        />
      )}
    </div>
  );
};

export default App;