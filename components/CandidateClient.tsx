import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Signal, Power, Mic, MicOff, Video, VideoOff, Loader2, AlertCircle, BrainCircuit, User } from 'lucide-react';

interface CandidateClientProps {
  sessionId: string;
  onLeave: () => void;
}

const CandidateClient: React.FC<CandidateClientProps> = ({ sessionId, onLeave }) => {
  const localVideoRef = useRef<HTMLVideoElement>(null); // Small Window (Candidate)
  const remoteVideoRef = useRef<HTMLVideoElement>(null); // Big Window (Interviewer)
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [status, setStatus] = useState('Connecting to Interviewer...');
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [interviewerConnected, setInterviewerConnected] = useState(false);
  
  // 1. Initialize Camera (Candidate Stream)
  useEffect(() => {
    const init = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
              width: { ideal: 1920 }, 
              height: { ideal: 1080 },
              facingMode: "user"
          }, 
          audio: true 
        });
        setStream(mediaStream);
        
        // Simulate Interviewer Connection after 2.5 seconds
        setTimeout(() => {
            setInterviewerConnected(true);
            setStatus('Session Active');
        }, 2500);

      } catch (err) {
        console.error(err);
        setStatus('Error: Camera/Mic Access Denied');
      }
    };
    init();
    return () => {
      stream?.getTracks().forEach(t => t.stop());
    };
  }, []);

  // 2. Attach Streams to Video Elements
  useEffect(() => {
      if (stream) {
          // Attach to Small Window (Candidate/Self)
          if (localVideoRef.current) {
              localVideoRef.current.srcObject = stream;
              localVideoRef.current.muted = true; // Mute self to avoid feedback
              localVideoRef.current.play().catch(e => console.log("Local Play Error", e));
          }

          // Attach to Big Window (Simulated Interviewer)
          // In a real app, this would be a different RemoteStream.
          // For this demo, we mirror the local stream to simulate a 2-way call.
          if (interviewerConnected && remoteVideoRef.current) {
              remoteVideoRef.current.srcObject = stream;
              remoteVideoRef.current.muted = true; // Mute to prevent feedback loop on single device
              remoteVideoRef.current.play().catch(e => console.log("Remote Play Error", e));
          }
      }
  }, [stream, interviewerConnected]);

  const toggleMic = () => {
      if (stream) {
          stream.getAudioTracks().forEach(track => track.enabled = !micOn);
          setMicOn(!micOn);
      }
  };

  const toggleCam = () => {
      if (stream) {
          stream.getVideoTracks().forEach(track => track.enabled = !camOn);
          setCamOn(!camOn);
      }
  };

  return (
    <div className="h-screen w-full bg-slate-950 text-slate-200 relative overflow-hidden flex flex-col">
      
      {/* Header Overlay */}
      <div className="absolute top-0 left-0 w-full p-6 z-20 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <div className="pointer-events-auto">
           <div className="flex items-center gap-2 text-emerald-400 font-bold mb-1 tracking-tight shadow-black/50 drop-shadow-md">
              <BrainCircuit className="w-5 h-5" /> ClearviewAI
           </div>
           <div className="text-xs text-slate-300 font-mono uppercase bg-black/40 px-2 py-1 rounded backdrop-blur-sm inline-block border border-white/10">
              SESSION ID: <span className="text-white font-bold">{sessionId}</span>
           </div>
        </div>
        <div className="flex items-center gap-3 pointer-events-auto">
            {interviewerConnected && (
                <div className="bg-red-500/90 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 animate-pulse shadow-lg shadow-red-900/20">
                    <div className="w-2 h-2 bg-white rounded-full"></div> LIVE
                </div>
            )}
        </div>
      </div>

      {/* BIG WINDOW: Interviewer (Remote) */}
      <div className="absolute inset-0 z-0 flex items-center justify-center bg-slate-900">
          {interviewerConnected ? (
              <video 
                ref={remoteVideoRef} 
                className="w-full h-full object-cover opacity-90" 
                autoPlay 
                playsInline 
                muted 
              />
          ) : (
              <div className="flex flex-col items-center justify-center gap-4 text-slate-500 animate-pulse">
                  <div className="relative">
                      <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center">
                          <User className="w-10 h-10" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-slate-900 rounded-full p-1">
                         <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
                      </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-300">{status}</h3>
              </div>
          )}
          
          {/* Interviewer Label */}
          {interviewerConnected && (
             <div className="absolute top-1/2 left-6 bg-black/60 backdrop-blur px-3 py-1.5 rounded-lg text-white text-sm font-medium flex items-center gap-2 border border-white/10">
                <Signal className="w-4 h-4 text-emerald-400" /> Interviewer (Live)
             </div>
          )}
      </div>

      {/* SMALL WINDOW: Candidate (Self/PIP) */}
      <div className="absolute bottom-8 right-8 w-64 h-48 bg-slate-800 rounded-xl overflow-hidden border-2 border-slate-700 shadow-2xl z-10 group hover:border-emerald-500 transition-all hover:scale-105">
         {stream ? (
             <>
                 <video 
                    ref={localVideoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className={`w-full h-full object-cover transform scale-x-[-1] ${!camOn && 'opacity-0'}`} 
                 />
                 {!camOn && (
                     <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800 text-slate-500">
                         <VideoOff className="w-8 h-8 mb-2" />
                         <span className="text-xs font-bold">Camera Off</span>
                     </div>
                 )}
                 <div className="absolute bottom-2 left-2 bg-black/70 backdrop-blur px-2 py-1 rounded text-[10px] text-white font-bold z-20">
                    You (Candidate)
                 </div>
                 {!micOn && (
                     <div className="absolute top-2 right-2 bg-red-500/90 p-1.5 rounded-full z-20">
                         <MicOff className="w-3 h-3 text-white" />
                     </div>
                 )}
             </>
         ) : (
             <div className="w-full h-full flex items-center justify-center">
                 <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
             </div>
         )}
      </div>

      {/* Controls Overlay (Bottom Center) */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex items-center gap-4 z-30">
        <button 
            onClick={toggleMic}
            className={`p-4 rounded-full transition-all duration-200 ${micOn ? 'bg-slate-800/90 text-white hover:bg-slate-700 border-slate-600' : 'bg-red-500 text-white hover:bg-red-600 border-transparent'} backdrop-blur-md border shadow-lg hover:scale-110`}
            title={micOn ? "Mute" : "Unmute"}
        >
            {micOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
        </button>

        <button 
            onClick={toggleCam}
            className={`p-4 rounded-full transition-all duration-200 ${camOn ? 'bg-slate-800/90 text-white hover:bg-slate-700 border-slate-600' : 'bg-red-500 text-white hover:bg-red-600 border-transparent'} backdrop-blur-md border shadow-lg hover:scale-110`}
            title={camOn ? "Stop Video" : "Start Video"}
        >
            {camOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
        </button>

        <div className="w-px h-8 bg-white/20 mx-2"></div>

        <button 
            onClick={onLeave}
            className="px-8 py-4 rounded-full bg-red-600 hover:bg-red-700 text-white font-bold transition-all hover:scale-105 shadow-lg flex items-center gap-2"
        >
            <Power className="w-5 h-5" /> End Call
        </button>
      </div>

    </div>
  );
};

export default CandidateClient;