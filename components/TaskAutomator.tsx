
import React, { useState, useEffect, useRef } from 'react';
import { generateAutomationPlan, generateSpeech } from '../services/gemini';
import { decodeAudioData } from '../utils/audioUtils';

interface AutomationStep {
  command: string;
  status: 'PENDING' | 'EXECUTING' | 'COMPLETED' | 'FAILED';
}

const TaskAutomator: React.FC = () => {
  const [goal, setGoal] = useState('');
  const [steps, setSteps] = useState<AutomationStep[]>([]);
  const [loading, setLoading] = useState(false);
  const [isAutomating, setIsAutomating] = useState(false);
  const [reasoning, setReasoning] = useState('');
  
  const audioContextRef = useRef<AudioContext | null>(null);

  const announce = async (text: string) => {
    try {
      const pcmData = await generateSpeech(text, 'Fenrir');
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
      }
      const buffer = await decodeAudioData(pcmData, audioContextRef.current, 24000, 1);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextRef.current.destination);
      source.start(0);
    } catch (e) {
      console.warn('Speech announcement failed', e);
    }
  };

  const handleAutomate = async () => {
    if (!goal.trim()) return;
    setLoading(true);
    setSteps([]);
    setReasoning('');

    try {
      const plan = await generateAutomationPlan(goal);
      setSteps(plan.commands.map(cmd => ({ command: cmd, status: 'PENDING' })));
      setReasoning(plan.reasoning);
      setIsAutomating(true);
    } catch (err) {
      console.error(err);
      alert('Automation engine failed to parse goal.');
    } finally {
      setLoading(false);
    }
  };

  const runAutomation = async () => {
    if (steps.length === 0) return;
    
    for (let i = 0; i < steps.length; i++) {
      const currentStep = steps[i];
      
      // Update UI to executing
      setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'EXECUTING' } : s));
      
      // AI Announcement
      const announcement = `Sentinel: Executing ${currentStep.command}...`;
      await announce(announcement);
      
      // Artificial delay for "execution"
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update UI to completed
      setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'COMPLETED' } : s));
      await announce(`Sentinel: Command ${currentStep.command.split(' ')[0]} completed.`);
    }
    
    setIsAutomating(false);
    await announce("Sentinel: Full automation sequence verified and finalized.");
  };

  useEffect(() => {
    if (isAutomating && steps.length > 0 && steps.every(s => s.status === 'PENDING')) {
      runAutomation();
    }
  }, [isAutomating, steps]);

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8 flex flex-col items-center">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-black neon-text text-white uppercase tracking-tighter">Command Orchestrator</h1>
          <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mt-2">Gemini-Powered Task Automation Engine</p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 backdrop-blur-md mb-8">
          <label className="block text-[10px] font-bold text-cyan-500 uppercase tracking-widest mb-3 px-1">Define Security Goal</label>
          <div className="flex flex-col md:flex-row gap-4">
            <input 
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Block all widgets and purge MDM profiles..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-cyan-500 transition-colors font-mono text-sm"
              onKeyDown={(e) => e.key === 'Enter' && handleAutomate()}
            />
            <button 
              onClick={handleAutomate}
              disabled={loading || isAutomating || !goal}
              className="px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-2xl uppercase tracking-widest text-xs shadow-lg shadow-cyan-900/40 transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? <i className="fas fa-cog fa-spin mr-2"></i> : <i className="fas fa-play-circle mr-2"></i>}
              Initialize
            </button>
          </div>
        </div>

        {reasoning && (
          <div className="bg-cyan-900/10 border border-cyan-800/30 rounded-2xl p-5 mb-8 animate-fade-in">
             <h3 className="text-[10px] font-black text-cyan-500 uppercase tracking-widest mb-2">AI Reasoning Path</h3>
             <p className="text-sm text-slate-300 italic">"{reasoning}"</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 flex flex-col">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6 px-1 flex items-center gap-2">
              <i className="fas fa-list-ul text-cyan-500"></i> Execution Stack
            </h3>
            <div className="space-y-3 flex-1">
              {steps.length > 0 ? steps.map((step, i) => (
                <div key={i} className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
                  step.status === 'EXECUTING' ? 'bg-cyan-950/20 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.2)] scale-[1.02]' :
                  step.status === 'COMPLETED' ? 'bg-slate-950 border-green-900/50 opacity-50' :
                  'bg-slate-950 border-slate-800'
                }`}>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono opacity-30">0{i+1}</span>
                    <code className="text-sm font-bold text-white tracking-tighter">{step.command}</code>
                  </div>
                  <div>
                    {step.status === 'EXECUTING' && <i className="fas fa-spinner fa-spin text-cyan-400"></i>}
                    {step.status === 'COMPLETED' && <i className="fas fa-check-circle text-green-500"></i>}
                    {step.status === 'PENDING' && <i className="fas fa-clock text-slate-700"></i>}
                  </div>
                </div>
              )) : (
                <div className="h-40 flex flex-col items-center justify-center text-slate-700 border border-dashed border-slate-800 rounded-2xl">
                   <i className="fas fa-layer-group text-2xl mb-2 opacity-20"></i>
                   <span className="text-[10px] font-bold uppercase tracking-widest">Stack Empty</span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6">
            <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6 px-1 flex items-center gap-2">
              <i className="fas fa-book-medical text-cyan-500"></i> System Capabilities
            </h3>
            <div className="space-y-4">
              {[
                { cmd: 'ui block-widgets', desc: 'Neutralize all AppWidget providers' },
                { cmd: 'security purge-mdm', desc: 'Revoke enterprise control' },
                { cmd: 'security block-audio-pair', desc: 'Audio media stream isolation' },
                { cmd: 'ui lockdown-settings', desc: 'Neutralize sub-settings access' },
                { cmd: 'security shunt-trackers', desc: 'Telemetry domain blackhole' },
                { cmd: 'automator ip2module --proxy', desc: 'Proxy-shunted IP translation' }
              ].map((cap, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-950/50 rounded-xl border border-white/5">
                   <code className="text-[10px] text-cyan-400 font-bold">{cap.cmd}</code>
                   <span className="text-[10px] text-slate-500 uppercase tracking-tighter">{cap.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .animate-fade-in { animation: fadeIn 0.4s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default TaskAutomator;
