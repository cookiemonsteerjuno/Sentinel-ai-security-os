
import React, { useState, useEffect } from 'react';
import SecurityDashboard from './components/SecurityDashboard';
import ChatInterface from './components/ChatInterface';
import LiveAssistant from './components/LiveAssistant';
import ImageGenerator from './components/ImageGenerator';
import AudioTools from './components/AudioTools';
import GoogleSandbox from './components/GoogleSandbox';
import TaskAutomator from './components/TaskAutomator';
import FileSystemAccess from './components/FileSystemAccess';
import CommandReference from './components/CommandReference';
import SecurityIntelligence from './components/SecurityIntelligence';
import { ActiveTab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>(ActiveTab.DASHBOARD);
  const [isBooting, setIsBooting] = useState(true);
  const [bootStep, setBootStep] = useState(0);
  const [isHudActive, setIsHudActive] = useState(false);
  const [showQuickAssistant, setShowQuickAssistant] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(false);

  const bootMessages = [
    "INITIALIZING SENTINEL KERNEL...",
    "ESTABLISHING SECURE SANDBOX...",
    "ELEVATING PRIVILEGES: UID=0 (ROOT)...",
    "LOADING FENRIR VOICE CORE...",
    "INITIALIZING HUD OVERLAY ENGINE...",
    "SYSTRAY: SPEECH_LINK_ESTABLISHED...",
    "BLOCKING S-PEN AIR COMMANDS...",
    "BLOCKING NEARBY SHARE PROTOCOLS...",
    "SYSTEM INTEGRITY VERIFIED. DEPLOYING OMEGA."
  ];

  useEffect(() => {
    if (isBooting) {
      const interval = setInterval(() => {
        setBootStep(prev => {
          if (prev >= bootMessages.length - 1) {
            clearInterval(interval);
            setTimeout(() => setIsBooting(false), 800);
            return prev;
          }
          return prev + 1;
        });
      }, 150);
      return () => clearInterval(interval);
    }
  }, [isBooting]);

  const renderContent = () => {
    switch (activeTab) {
      case ActiveTab.DASHBOARD: return <SecurityDashboard />;
      case ActiveTab.TERMINAL: return <ChatInterface />;
      case ActiveTab.VOICE_COMM: return <LiveAssistant onStateChange={setIsVoiceActive} />;
      case ActiveTab.VISUALS: return <ImageGenerator />;
      case ActiveTab.AUDIO: return <AudioTools />;
      case ActiveTab.SANDBOX: return <GoogleSandbox />;
      case ActiveTab.AUTOMATOR: return <TaskAutomator />;
      case ActiveTab.FILE_SYSTEM: return <FileSystemAccess />;
      case ActiveTab.COMMAND_REF: return <CommandReference />;
      case ActiveTab.SECURITY_INTEL: return <SecurityIntelligence />;
      default: return <SecurityDashboard />;
    }
  };

  const NavItem: React.FC<{ tab: ActiveTab; icon: string; label: string }> = ({ tab, icon, label }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-300 w-full md:w-auto md:px-6 md:py-3 md:flex-row md:gap-3 ${
        activeTab === tab
          ? 'bg-cyan-600/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_15px_rgba(8,145,178,0.2)]'
          : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
      }`}
    >
      <i className={`fas ${icon} text-xl md:text-lg`}></i>
      <span className="text-xs md:text-sm font-bold mt-1 md:mt-0">{label}</span>
    </button>
  );

  if (isBooting) {
    return (
      <div className="h-screen w-screen bg-black flex flex-col items-center justify-center p-6 font-mono text-cyan-500">
        <div className="w-16 h-16 mb-8 rounded-lg bg-cyan-600 flex items-center justify-center shadow-[0_0_40px_rgba(8,145,178,0.8)] animate-pulse">
           <i className="fas fa-shield-halved text-white text-3xl"></i>
        </div>
        <div className="max-w-md w-full">
          <div className="flex justify-between mb-2">
            <span className="text-xs font-bold tracking-widest uppercase">Sentinel Bootloader</span>
            <span className="text-xs font-bold">{Math.round((bootStep / (bootMessages.length - 1)) * 100)}%</span>
          </div>
          <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden mb-6">
            <div 
              className="h-full bg-cyan-500 transition-all duration-300 shadow-[0_0_10px_#06b6d4]" 
              style={{ width: `${(bootStep / (bootMessages.length - 1)) * 100}%` }}
            />
          </div>
          <div className="h-20 text-center">
            <p className="text-cyan-400 text-sm animate-pulse font-mono tracking-tighter">{bootMessages[bootStep]}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-screen bg-slate-950 overflow-hidden relative ${isHudActive ? 'hud-active' : ''}`}>
      <div className="pointer-events-none fixed inset-0 z-[999] opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]"></div>

      {/* Persistent Sentinel Voice Orb */}
      <div 
        onClick={() => setShowQuickAssistant(!showQuickAssistant)}
        className={`fixed bottom-24 right-6 z-[1000] w-16 h-16 rounded-full flex items-center justify-center cursor-pointer transition-all duration-500 animate-float
          ${isVoiceActive 
            ? 'bg-cyan-500 shadow-[0_0_40px_rgba(6,182,212,0.8)] border-4 border-white scale-110' 
            : 'bg-cyan-900/40 border-2 border-cyan-500/50 grayscale opacity-70 hover:grayscale-0 hover:opacity-100 hover:scale-105'
          }`}
      >
        <div className={`absolute inset-0 rounded-full bg-cyan-400 opacity-20 ${isVoiceActive ? 'animate-ping' : ''}`}></div>
        <i className={`fas ${isVoiceActive ? 'fa-volume-high' : 'fa-headset'} text-white text-2xl`}></i>
      </div>

      {showQuickAssistant && (
        <div className="fixed bottom-44 right-6 z-[1000] w-80 max-h-[400px] bg-slate-900/90 backdrop-blur-xl border border-cyan-500/30 rounded-3xl shadow-2xl flex flex-col animate-slide-up overflow-hidden">
          <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-cyan-900/10">
            <span className="text-xs font-black text-cyan-400 uppercase tracking-widest">Active Intelligence HUD</span>
            <button onClick={() => setShowQuickAssistant(false)}><i className="fas fa-times text-slate-500 hover:text-white"></i></button>
          </div>
          <div className="flex-1 p-4 overflow-y-auto font-mono text-[11px] text-cyan-500/80 space-y-2">
            <p className="opacity-50 italic">Fenrir is monitoring current layers...</p>
            <div className="bg-black/40 p-2 rounded border border-cyan-500/10">
              <span className="text-cyan-400">[VOICE]</span> 24/7 Speech channel standby.
            </div>
            <div className="bg-black/40 p-2 rounded border border-cyan-500/10">
              <span className="text-red-400">[ADVICE]</span> Detected unencrypted Wi-Fi beacon. Recommend VPN toggle.
            </div>
          </div>
          <div className="p-4 bg-slate-950 border-t border-slate-800">
             <button 
                onClick={() => {setActiveTab(ActiveTab.VOICE_COMM); setShowQuickAssistant(false);}}
                className="w-full bg-cyan-600 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest text-white hover:bg-cyan-500 transition-all"
             >
                Engage Deep Voice Channel
             </button>
          </div>
        </div>
      )}

      <div className="md:hidden p-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-cyan-600 flex items-center justify-center shadow-lg">
            <i className="fas fa-shield-halved text-white text-sm"></i>
          </div>
          <h1 className="font-bold text-lg tracking-wider text-white">SENTINEL</h1>
        </div>
        <button 
          onClick={() => setIsHudActive(!isHudActive)}
          className={`text-[10px] font-black px-3 py-1 rounded-lg transition-all ${isHudActive ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-500 border border-slate-700'}`}
        >
          HUD_ACTIVE
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 p-4 shrink-0">
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">
              <i className="fas fa-shield-halved text-white text-lg"></i>
            </div>
            <div>
              <h1 className="font-bold text-xl tracking-wider uppercase text-white">SENTINEL</h1>
              <p className="text-xs text-slate-500 font-mono">ENFORCEMENT v4.0</p>
            </div>
          </div>
          
          <nav className="space-y-1 flex-1 overflow-y-auto custom-scrollbar">
            <NavItem tab={ActiveTab.DASHBOARD} icon="fa-chart-line" label="Dashboard" />
            <NavItem tab={ActiveTab.SECURITY_INTEL} icon="fa-user-shield" label="Security Intel" />
            <NavItem tab={ActiveTab.COMMAND_REF} icon="fa-book" label="Command Ref" />
            <NavItem tab={ActiveTab.AUTOMATOR} icon="fa-robot" label="Automator" />
            <NavItem tab={ActiveTab.FILE_SYSTEM} icon="fa-folder-tree" label="File Access" />
            <NavItem tab={ActiveTab.TERMINAL} icon="fa-terminal" label="Terminal" />
            <NavItem tab={ActiveTab.VOICE_COMM} icon="fa-phone-lock" label="Fenrir Voice" />
            <NavItem tab={ActiveTab.VISUALS} icon="fa-image" label="Visuals" />
            <NavItem tab={ActiveTab.AUDIO} icon="fa-wave-square" label="Audio Lab" />
          </nav>

          <div className="mt-4 pt-4 border-t border-slate-800">
             <button 
               onClick={() => setIsHudActive(!isHudActive)}
               className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-widest border transition-all flex items-center justify-center gap-2 ${isHudActive ? 'bg-cyan-600/20 border-cyan-500 text-cyan-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}
             >
               <i className="fas fa-desktop"></i> {isHudActive ? 'HUD: ENABLED' : 'HUD: DISABLED'}
             </button>
          </div>
        </aside>

        <main className="flex-1 relative overflow-hidden flex flex-col bg-slate-950">
           {renderContent()}
        </main>
      </div>

      <nav className="md:hidden bg-slate-900 border-t border-slate-800 p-2 grid grid-cols-4 gap-1 shrink-0">
        <NavItem tab={ActiveTab.DASHBOARD} icon="fa-chart-line" label="Dash" />
        <NavItem tab={ActiveTab.SECURITY_INTEL} icon="fa-user-shield" label="Intel" />
        <NavItem tab={ActiveTab.TERMINAL} icon="fa-terminal" label="Term" />
        <NavItem tab={ActiveTab.VOICE_COMM} icon="fa-phone-lock" label="Fenrir" />
      </nav>

      <style>{`
        .hud-active main {
          opacity: 0.85;
          filter: brightness(1.1) contrast(1.1);
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-float { animation: float 3s ease-in-out infinite; }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up { animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default App;
