export interface IIMEAnalysis {
  timestamp: number;
  suspicionScore: number; // 0-100
  stressLevel: number; // 0-100
  confidenceScore: number; // 0-100
  hesitationScore: number; // 0-100
  gazeDirection: 'center' | 'off-screen-left' | 'off-screen-right' | 'down' | 'up' | 'unknown';
  behavioralFlags: string[];
  aiLikenessScore: number; // 0-100
  notes: string;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  type: 'INFO' | 'WARNING' | 'CRITICAL' | 'SYSTEM';
  message: string;
}

export enum SessionState {
  LANDING = 'LANDING',
  SETUP = 'SETUP',
  LIVE = 'LIVE',
  REPORT = 'REPORT',
}

export type UserRole = 'INTERVIEWER' | 'CANDIDATE' | null;

export interface DeviceStats {
  keyboardBursts: number;
  appSwitches: number;
  lastEvent: string;
  riskScore: number;
}