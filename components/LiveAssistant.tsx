
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { MODEL_LIVE, SYSTEM_INSTRUCTION_SECURITY } from '../constants';
import { createPcmBlob, decodeAudioData, base64ToUint8Array } from '../utils/audioUtils';

interface LiveAssistantProps {
  onStateChange?: (isActive: boolean) => void;
}

const LiveAssistant: React.FC<LiveAssistantProps> = ({ onStateChange }) => {
  const [connected, setConnected] = useState(false);
  const [status, setStatus] = useState('Standby');
  const [volume, setVolume] = useState(0);

  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const inputSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const outputNodeRef = useRef<GainNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  useEffect(() => {
    onStateChange?.(connected);
  }, [connected, onStateChange]);

  const initAudio = () => {
    inputAudioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
    outputAudioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
    outputNodeRef.current = outputAudioContextRef.current.createGain();
    outputNodeRef.current.connect(outputAudioContextRef.current.destination);
  };

  const connect = async () => {
    try {
      setStatus('Initializing Link...');
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      initAudio();
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: MODEL_LIVE,
        callbacks: {
          onopen: () => {
            setStatus('Secure Voice Channel Open');
            setConnected(true);
            startAudioStreaming(sessionPromise);
          },
          onmessage: async (message: LiveServerMessage) => {
            handleServerMessage(message);
          },
          onclose: () => {
            setStatus('Channel Terminated');
            setConnected(false);
            stopAudioStreaming();
          },
          onerror: (err) => {
            console.error(err);
            setStatus('Error: Cryptographic Link Failure');
            setConnected(false);
            stopAudioStreaming();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Fenrir' } },
          },
          systemInstruction: SYSTEM_INSTRUCTION_SECURITY,
        },
      });
      sessionPromiseRef.current = sessionPromise;
    } catch (error) {
      console.error("Connection failed", error);
      setStatus('Context Failure');
    }
  };

  const startAudioStreaming = (sessionPromise: Promise<any>) => {
    if (!inputAudioContextRef.current || !streamRef.current) return;
    const ctx = inputAudioContextRef.current;
    inputSourceRef.current = ctx.createMediaStreamSource(streamRef.current);
    processorRef.current = ctx.createScriptProcessor(4096, 1, 1);
    processorRef.current.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      let sum = 0;
      for (let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
      setVolume(Math.sqrt(sum / inputData.length));
      const pcmBlob = createPcmBlob(inputData);
      sessionPromise.then(session => {
        session.sendRealtimeInput({ media: pcmBlob });
      });
    };
    inputSourceRef.current.connect(processorRef.current);
    processorRef.current.connect(ctx.destination);
  };

  const handleServerMessage = async (message: LiveServerMessage) => {
    const outputCtx = outputAudioContextRef.current;
    if (!outputCtx || !outputNodeRef.current) return;
    const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
      const audioBuffer = await decodeAudioData(base64ToUint8Array(base64Audio), outputCtx, 24000, 1);
      const source = outputCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(outputNodeRef.current);
      source.addEventListener('ended', () => {
        sourcesRef.current.delete(source);
      });
      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += audioBuffer.duration;
      sourcesRef.current.add(source);
    }
    if (message.serverContent?.interrupted) {
       for (const src of sourcesRef.current) {
         try { src.stop(); } catch(e) {}
       }
       sourcesRef.current.clear();
       nextStartTimeRef.current = 0;
    }
  };

  const stopAudioStreaming = () => {
    inputSourceRef.current?.disconnect();
    processorRef.current?.disconnect();
    streamRef.current?.getTracks().forEach(t => t.stop());
  };

  const disconnect = () => {
    stopAudioStreaming();
    sessionPromiseRef.current?.then(session => {
        if(session.close) session.close(); 
    }).catch(() => {});
    inputAudioContextRef.current?.close();
    outputAudioContextRef.current?.close();
    setConnected(false);
    setStatus('Link Disengaged');
    setVolume(0);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-950 to-black">
      <div className={`relative w-64 h-64 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${
        connected ? 'border-cyan-600 shadow-[0_0_60px_rgba(8,145,178,0.5)]' : 'border-slate-800'
      }`}>
        <div 
          className="absolute rounded-full bg-cyan-900/10 transition-all duration-75"
          style={{
            width: `${100 + volume * 500}%`,
            height: `${100 + volume * 500}%`,
            opacity: connected ? 0.8 : 0
          }}
        />
        <i className={`fas fa-phone-lock text-5xl transition-colors duration-300 ${connected ? 'text-cyan-500' : 'text-slate-700'}`}></i>
      </div>

      <div className="mt-12 text-center">
        <h2 className="text-2xl font-black mb-2 font-mono text-cyan-500 tracking-[0.2em]">{status.toUpperCase()}</h2>
        <p className="text-slate-600 text-[10px] font-mono uppercase tracking-widest mb-8">
          {connected ? 'FENRIR_PERSISTENT_LINK_ACTIVE' : 'AWAITING_ROOT_COMMS'}
        </p>
        {!connected ? (
          <button
            onClick={connect}
            className="bg-cyan-700 hover:bg-cyan-600 text-white font-black py-4 px-10 rounded-full shadow-2xl transition-all hover:scale-105 active:scale-95 uppercase font-mono text-xs tracking-[0.3em] border border-cyan-500/30"
          >
            Engage Link
          </button>
        ) : (
          <button
            onClick={disconnect}
            className="bg-red-950 hover:bg-red-800 text-red-100 font-black py-4 px-10 rounded-full shadow-2xl transition-all hover:scale-105 active:scale-95 uppercase font-mono text-xs tracking-[0.3em] border border-red-500/30"
          >
            Kill Channel
          </button>
        )}
      </div>
    </div>
  );
};

export default LiveAssistant;
