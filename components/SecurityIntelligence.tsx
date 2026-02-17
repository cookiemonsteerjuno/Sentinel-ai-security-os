
import React, { useState, useEffect } from 'react';
import { generateChatResponse, generateSpeech } from '../services/gemini';
import { decodeAudioData } from '../utils/audioUtils';

interface AdviceCard {
  id: string;
  threat: string;
  advice: string;
  options: string[];
  severity: 'LOW' | 'MEDIUM' | 'CRITICAL';
}

const INITIAL_ADVICE: AdviceCard[] = [
  {
    id: '1',
    threat: 'Wireless Casting Request',
    advice: 'An external device is attempting to initialize a Smart View / Miracast session to mirror your primary display.',
    options: ['Shunt Cast Protocol', 'Block Request', 'Whitelist (Not Recommended)'],
    severity: 'CRITICAL'
  },
  {
    id: '2',
    threat: 'Lock Screen Data Leak',
    advice: 'Notification previews are currently visible on the lock screen, exposing private authentication tokens.',
    options: ['Enforce Lock Screen Privacy', 'Suppress All Notifications', 'Ignore'],
    severity: 'MEDIUM'
  },
  {
    id: '3',
    threat: 'Unencrypted Wi-Fi Detection',
    advice: 'Sentinel has detected an active unencrypted broadcast. This is a vector for Man-in-the-Middle attacks.',
    options: ['Enable System VPN', 'Shunt Wi-Fi Module', 'Ignore (Risky)'],
    severity: 'CRITICAL'
  }
];

const SecurityIntelligence: React.FC = () => {
  const [adviceList, setAdviceList] = useState<AdviceCard[]>(INITIAL_ADVICE);
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speakAdvice = async (card: AdviceCard) => {
    if (isSpeaking) return;
    setIsSpeaking(true);
    try {
      const text = `Sentinel Alert: ${card.threat}. ${card.advice} Your options are: ${card.options.join(', ')}. Command me now.`;
      const pcmData = await generateSpeech(text, 'Fenrir');
      const ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
      const buffer = await decodeAudioData(pcmData, ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => setIsSpeaking(false);
      source.start(0);
    } catch (e) {
      console.error(e);
      setIsSpeaking(false);
    }
  };

  const generateNewAdvice = async () => {
    setLoading(true);
    try {
      const prompt = "Generate a new cyber security threat alert regarding wireless sharing (Quick Share) or lock screen security. Provide 3 tactical options.";
      const response = await generateChatResponse(prompt, [], false);
      
      const newAdvice: AdviceCard = {
        id: Math.random().toString(),
        threat: "New Potential Vector Detected",
        advice: response.slice(0, 150) + "...",
        options: ["Shunt Service", "Isolate App", "Log & Monitor"],
        severity: 'MEDIUM'
      };
      
      setAdviceList(prev => [newAdvice, ...prev]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 h-full overflow-y-auto bg-slate-950 font-mono">
      <div className="mb-10 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-tighter neon-text">Security Intelligence</h1>
          <p className="text-slate-500 text-xs uppercase tracking-widest mt-1">Fenrir 24/7 Tactical Advice Hub</p>
        </div>
        <button 
          onClick={generateNewAdvice}
          disabled={loading}
          className="bg-cyan-600/20 border border-cyan-500/50 text-cyan-400 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-cyan-600/40 transition-all"
        >
          {loading ? 'Analyzing...' : 'Refresh Intel'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {adviceList.map((item) => (
          <div 
            key={item.id} 
            className={`bg-slate-900/60 border rounded-3xl p-6 transition-all group flex flex-col justify-between ${
              item.severity === 'CRITICAL' ? 'border-red-500/30' : 'border-slate-800'
            }`}
          >
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className={`text-[10px] font-black px-2 py-1 rounded border ${
                  item.severity === 'CRITICAL' ? 'bg-red-950 text-red-400 border-red-500/40' : 'bg-slate-950 text-yellow-500 border-yellow-500/40'
                }`}>
                  {item.severity}
                </span>
                <button 
                  onClick={() => speakAdvice(item)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isSpeaking ? 'bg-cyan-500 text-white animate-pulse' : 'bg-slate-800 text-slate-500 hover:text-cyan-400'}`}
                >
                  <i className="fas fa-volume-up"></i>
                </button>
              </div>
              <h3 className="text-xl font-black text-white mb-3 tracking-tighter">{item.threat}</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-6 italic">"{item.advice}"</p>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2 block">Tactical Options:</span>
              <div className="grid grid-cols-1 gap-2">
                {item.options.map((opt, i) => (
                  <button 
                    key={i}
                    className="w-full py-3 px-4 bg-slate-950 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 text-left hover:border-cyan-500 hover:text-cyan-400 transition-all flex items-center justify-between group"
                  >
                    {opt}
                    <i className="fas fa-chevron-right text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"></i>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 p-8 bg-cyan-950/10 border border-cyan-500/20 rounded-3xl flex items-center gap-6">
        <div className="w-16 h-16 rounded-2xl bg-cyan-600 flex items-center justify-center shrink-0 shadow-lg shadow-cyan-900/40">
           <i className="fas fa-tower-broadcast text-white text-2xl animate-pulse"></i>
        </div>
        <div>
          <h4 className="text-white font-black uppercase tracking-tighter">Continuous Speech Link Active</h4>
          <p className="text-sm text-slate-500">Sentinel Fenrir is monitoring all device vectors. Voice alerts will trigger automatically upon critical breach detection.</p>
        </div>
      </div>
    </div>
  );
};

export default SecurityIntelligence;
