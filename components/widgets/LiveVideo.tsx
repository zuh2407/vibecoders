import React, { useEffect, useRef, useState } from 'react';
import { 
  Camera, Loader2, ScanFace, Mic, MicOff, Video, VideoOff, 
  PhoneOff, MoreVertical, Settings, ShieldCheck, Signal, User,
  Users, UserPlus, Move
} from 'lucide-react';

interface LiveVideoProps {
  onFrameCapture: (base64: string) => void;
  isAnalyzing: boolean;
  suspicionScore: number;
  onEndCall: () => void;
  sessionId?: string;
}

const LiveVideo: React.FC<LiveVideoProps> = ({ onFrameCapture, isAnalyzing, suspicionScore, onEndCall, sessionId }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null); // Candidate (Big Screen)
  const selfVideoRef = useRef<HTMLVideoElement>(null);   // Interviewer (PIP)
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'waiting' | 'connecting' | 'connected'>('waiting');

  // Dragging State
  const [pipPos, setPipPos] = useState({ x: 20, y: 20 }); 
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const [hasInitializedPos, setHasInitializedPos] = useState(false);

  // 1. Initialize Local Camera (Interviewer)
  useEffect(() => {
    const startLocalVideo = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 640, height: 480 }, 
          audio: true 
        });
        setLocalStream(mediaStream);
        if (selfVideoRef.current) {
          selfVideoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        console.error("Error accessing camera", err);
      }
    };
    startLocalVideo();
    return () => {
      localStream?.getTracks().forEach(t => t.stop());
    };
  }, []);

  // 1b. Set Initial PIP Position (Bottom Right)
  useEffect(() => {
      if (containerRef.current && !hasInitializedPos) {
          const { width, height } = containerRef.current.getBoundingClientRect();
          setPipPos({ x: width - 210, y: height - 160 });
          setHasInitializedPos(true);
      }
  }, [hasInitializedPos]);

  // 2. Toggle Local Controls
  useEffect(() => {
    if (localStream) {
      localStream.getVideoTracks().forEach(t => t.enabled = camOn);
      localStream.getAudioTracks().forEach(t => t.enabled = micOn);
    }
  }, [camOn, micOn, localStream]);

  // 3. Attach Stream Logic
  useEffect(() => {
    if (connectionStatus === 'connected' && remoteVideoRef.current) {
        const streamToUse = remoteStream || localStream;
        if (streamToUse) {
            // Creating a new MediaStream instance helps when reusing tracks
            const newStream = new MediaStream(streamToUse.getTracks());
            remoteVideoRef.current.srcObject = newStream;
            remoteVideoRef.current.play().catch(e => console.log('Autoplay prevented', e));
        }
    }
  }, [connectionStatus, remoteStream, localStream]);

  // 4. AI Frame Capture
  useEffect(() => {
    const interval = setInterval(() => {
      if (remoteVideoRef.current && canvasRef.current && connectionStatus === 'connected') {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          ctx.drawImage(remoteVideoRef.current, 0, 0, 640, 480);
          const base64 = canvasRef.current.toDataURL('image/jpeg', 0.6).split(',')[1];
          onFrameCapture(base64);
        }
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [onFrameCapture, connectionStatus]);

  // 5. Simulate Remote Connection (Demo Mode)
  const simulateCandidateJoin = () => {
      if (!localStream) return;
      
      setConnectionStatus('connecting');
      
      setTimeout(() => {
          // Setting remoteStream to localStream forces the update
          setRemoteStream(localStream); 
          setConnectionStatus('connected');
      }, 1500);
  };

  // 6. Drag Logic
  const handleMouseDown = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(true);
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      dragOffset.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
      };
  };

  useEffect(() => {
      const handleMouseMove = (e: MouseEvent) => {
          if (isDragging && containerRef.current) {
              const containerRect = containerRef.current.getBoundingClientRect();
              let newX = e.clientX - containerRect.left - dragOffset.current.x;
              let newY = e.clientY - containerRect.top - dragOffset.current.y;
              const pipWidth = 192; 
              const pipHeight = 144; 
              newX = Math.max(0, Math.min(newX, containerRect.width - pipWidth));
              newY = Math.max(0, Math.min(newY, containerRect.height - pipHeight));
              setPipPos({ x: newX, y: newY });
          }
      };
      const handleMouseUp = () => setIsDragging(false);
      if (isDragging) {
          window.addEventListener('mousemove', handleMouseMove);
          window.addEventListener('mouseup', handleMouseUp);
      }
      return () => {
          window.removeEventListener('mousemove', handleMouseMove);
          window.removeEventListener('mouseup', handleMouseUp);
      };
  }, [isDragging]);

  const getBorderColor = () => {
    if (suspicionScore > 75) return 'ring-4 ring-red-500 shadow-[0_0_50px_rgba(239,68,68,0.3)]';
    if (suspicionScore > 40) return 'ring-2 ring-amber-500';
    return 'ring-1 ring-slate-700';
  };

  return (
    <div ref={containerRef} className={`relative w-full h-full bg-slate-950 rounded-xl overflow-hidden flex flex-col shadow-2xl transition-all duration-500 ${getBorderColor()}`}>
      
      {/* Top Bar Overlay */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
           <div className="bg-slate-900/80 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-2">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span className="text-[10px] font-bold text-slate-300 tracking-wider">CLEARVIEW PROTOCOL</span>
           </div>
           {connectionStatus === 'connected' && (
               <div className="bg-slate-900/80 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-[10px] font-bold text-slate-300 tracking-wider">REC</span>
               </div>
           )}
        </div>
        <div className="flex items-center gap-2 pointer-events-auto">
           <div className={`flex items-center gap-1 px-2 py-1 rounded bg-slate-900/50 text-[10px] font-mono border ${connectionStatus === 'connected' ? 'text-emerald-500 border-emerald-500/30' : 'text-slate-500 border-slate-700'}`}>
              <Signal className="w-3 h-3" /> {connectionStatus === 'connected' ? 'LIVE' : 'NO SIGNAL'}
           </div>
        </div>
      </div>

      {/* Main Video Feed (Candidate) */}
      <div className="flex-1 relative bg-slate-900 flex items-center justify-center overflow-hidden group">
        
        {connectionStatus === 'connected' ? (
             <video 
              key="main-feed-video"
              ref={remoteVideoRef} 
              autoPlay 
              playsInline 
              muted={true} 
              className="w-full h-full object-cover" 
            />
        ) : (
            /* Waiting State UI */
            <div className="flex flex-col items-center gap-6 text-slate-600">
                <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center animate-pulse">
                        <UserPlus className="w-10 h-10 text-slate-500" />
                    </div>
                    {connectionStatus === 'connecting' && (
                         <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center border-4 border-slate-900">
                            <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                        </div>
                    )}
                </div>
                <div className="text-center space-y-1">
                    <h3 className="text-slate-300 font-bold text-lg">
                        {connectionStatus === 'connecting' ? 'Establishing Secure Handshake...' : 'Waiting for Candidate'}
                    </h3>
                    <p className="text-xs font-mono text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full">SESSION ID: {sessionId || '---'}</p>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto mt-2">
                        {connectionStatus === 'connecting' ? 'Verifying biometric encryption keys...' : 'Share the Session ID with the candidate to begin the secure interview stream.'}
                    </p>
                </div>
            </div>
        )}
       
        {/* IIME Scanning Overlay */}
        {isAnalyzing && connectionStatus === 'connected' && (
            <div className="absolute top-4 right-4 z-10 bg-black/60 backdrop-blur text-emerald-400 px-3 py-1 rounded text-xs font-mono flex items-center gap-2 border border-emerald-500/30">
                <Loader2 className="w-3 h-3 animate-spin" />
                ANALYZING BEHAVIOR
            </div>
        )}

        {/* AR Overlay */}
        {connectionStatus === 'connected' && (
            <>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40%] h-[60%] border border-white/10 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-emerald-500/50 rounded-tl"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-emerald-500/50 rounded-tr"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-emerald-500/50 rounded-bl"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-emerald-500/50 rounded-br"></div>
                </div>
                 <div className="absolute bottom-4 left-4 z-10">
                    <div className="bg-black/60 backdrop-blur px-3 py-1.5 rounded-lg text-white text-sm font-medium flex flex-col shadow-lg">
                        <span>Remote Candidate</span>
                        {suspicionScore > 60 && <span className="text-[10px] text-red-400 font-bold flex items-center gap-1"><ScanFace className="w-3 h-3"/> SUSPICIOUS BEHAVIOR</span>}
                    </div>
                </div>
            </>
        )}
      </div>

      {/* Draggable Picture-in-Picture (Interviewer Self View) - ALWAYS VISIBLE */}
      <div 
        onMouseDown={handleMouseDown}
        style={{ 
            left: pipPos.x, 
            top: pipPos.y,
            cursor: isDragging ? 'grabbing' : 'grab',
        }}
        className={`absolute w-48 h-36 bg-slate-800 rounded-lg overflow-hidden border-2 border-slate-700 shadow-2xl z-30 group hover:border-emerald-500 hover:scale-105 ${isDragging ? 'opacity-90 scale-105 ring-2 ring-emerald-500' : ''}`}
      >
          {/* Drag Handle */}
          <div className="absolute inset-0 z-40 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
             <Move className="w-8 h-8 text-white/70 drop-shadow-md" />
          </div>

          <video 
            ref={selfVideoRef}
            autoPlay
            playsInline
            muted // Always mute self
            className={`w-full h-full object-cover transform scale-x-[-1] ${!camOn && 'opacity-0'}`}
          />
          {!camOn && (
              <div className="absolute inset-0 flex items-center justify-center text-slate-500 bg-slate-900">
                  <User className="w-8 h-8" />
              </div>
          )}
          <div className="absolute bottom-1 left-1 bg-black/60 px-2 py-0.5 rounded text-[10px] text-white font-medium z-50 pointer-events-none">
            You (Interviewer)
          </div>
          <div className="absolute top-1 right-1 z-50">
            {!micOn && <div className="bg-red-500 p-1 rounded-full"><MicOff className="w-3 h-3 text-white"/></div>}
          </div>
      </div>

      {/* Bottom Control Bar */}
      <div className="h-20 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-4 px-6 shrink-0 relative z-30">
        
        <button 
            onClick={() => setMicOn(!micOn)}
            className={`p-4 rounded-full transition-all duration-200 ${micOn ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-red-500/20 text-red-500 hover:bg-red-500/30'}`}
            title={micOn ? "Mute" : "Unmute"}
        >
            {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </button>
        
        <button 
            onClick={() => setCamOn(!camOn)}
            className={`p-4 rounded-full transition-all duration-200 ${camOn ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-red-500/20 text-red-500 hover:bg-red-500/30'}`}
            title={camOn ? "Stop Video" : "Start Video"}
        >
            {camOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        {/* DEMO BUTTON: Simulate Connection */}
        {connectionStatus === 'waiting' && (
            <button 
                onClick={simulateCandidateJoin}
                className="bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/50 px-6 py-3 rounded-full font-bold flex items-center gap-2 text-xs transition-all animate-pulse"
            >
                <Users className="w-4 h-4" />
                Simulate Candidate
            </button>
        )}

        <button 
            onClick={onEndCall}
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-full font-bold flex items-center gap-2 transition-all hover:scale-105 shadow-lg shadow-red-900/20 mx-4"
        >
            <PhoneOff className="w-5 h-5" />
            End Session
        </button>

        <button className="p-4 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors">
            <Settings className="w-5 h-5" />
        </button>
      </div>

      <canvas ref={canvasRef} width="640" height="480" className="hidden" />
    </div>
  );
};

export default LiveVideo;