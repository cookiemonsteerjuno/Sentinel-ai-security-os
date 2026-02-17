
import React, { useState } from 'react';

interface GoogleApp {
  id: string;
  name: string;
  icon: string;
  color: string;
  status: 'ISOLATED' | 'MONITORING' | 'CONTAINED' | 'THREAT_BLOCKED' | 'SHUNTED';
  threatLevel: number;
}

const GOOGLE_APPS: GoogleApp[] = [
  { id: 'gmail', name: 'Gmail', icon: 'fa-envelope', color: 'text-red-500', status: 'ISOLATED', threatLevel: 12 },
  { id: 'drive', name: 'Drive', icon: 'fa-hard-drive', color: 'text-yellow-500', status: 'CONTAINED', threatLevel: 5 },
  { id: 'photos', name: 'Photos', icon: 'fa-image', color: 'text-blue-400', status: 'ISOLATED', threatLevel: 8 },
  { id: 'maps', name: 'Maps', icon: 'fa-map-location-dot', color: 'text-green-500', status: 'MONITORING', threatLevel: 22 },
  { id: 'youtube', name: 'YouTube', icon: 'fa-play', color: 'text-red-600', status: 'CONTAINED', threatLevel: 15 },
  { id: 'chrome', name: 'Chrome', icon: 'fa-globe', color: 'text-blue-500', status: 'THREAT_BLOCKED', threatLevel: 45 },
  { id: 'playstore', name: 'Play Store', icon: 'fa-bag-shopping', color: 'text-cyan-400', status: 'CONTAINED', threatLevel: 3 },
  { id: 'contacts', name: 'Contacts', icon: 'fa-address-book', color: 'text-blue-600', status: 'ISOLATED', threatLevel: 2 },
  { id: 'pay', name: 'Google Pay', icon: 'fa-credit-card', color: 'text-blue-400', status: 'CONTAINED', threatLevel: 10 },
  { id: 'keep', name: 'Keep Notes', icon: 'fa-note-sticky', color: 'text-yellow-400', status: 'ISOLATED', threatLevel: 4 },
  { id: 'calendar', name: 'Calendar', icon: 'fa-calendar-days', color: 'text-blue-500', status: 'MONITORING', threatLevel: 6 },
];

const GoogleSandbox: React.FC = () => {
  const [apps, setApps] = useState<GoogleApp[]>(GOOGLE_APPS);
  const [globalLock, setGlobalLock] = useState(true);
  const [trackersBlocked, setTrackersBlocked] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString('en-GB')}] ${msg}`, ...prev].slice(0, 10));
  };

  const toggleAppIsolation = (id: string) => {
    setApps(prev => prev.map(app => {
      if (app.id === id) {
        const newStatus = app.status === 'ISOLATED' ? 'CONTAINED' : 'ISOLATED';
        addLog(`SANDBOX: ${app.name} isolation level adjusted to ${newStatus}.`);
        return { ...app, status: newStatus };
      }
      return app;
    }));
  };

  const sandboxAllApps = () => {
    setApps(prev => prev.map(app => ({ ...app, status: 'ISOLATED' })));
    addLog(`CRITICAL: Enforcing TOTAL ISOLATION on entire Google Suite.`);
  };

  const purgeCache = (appName: string) => {
    addLog(`PURGE: Wiping volatile data for ${appName}. Environment sanitized.`);
  };

  const stripLocation = (appName: string) => {
    addLog(`GPS_STRIP: Location permission hard-revoked for ${appName}. Shunting to dummy data.`);
  };

  const masterKillSwitch = () => {
    setGlobalLock(!globalLock);
    const state = !globalLock ? 'ENABLED' : 'TERMINATED';
    addLog(`CRITICAL: Google Service Framework ${state}. Master shunt ${!globalLock ? 'closed' : 'opened'}.`);
    if (!globalLock) {
        setApps(prev => prev.map(a => ({...a, status: 'ISOLATED'})));
    }
  };

  const shuntTrackers = () => {
    setTrackersBlocked(true);
    addLog(`TRACKER_SHIELD: Engaging domain-level blackhole for Google telemetry.`);
    setApps(prev => prev.map(app => ({...app, status: 'SHUNTED', threatLevel: Math.max(0, app.threatLevel - 10)})));
    setTimeout(() => {
        addLog(`TRACKER_SHIELD: 14 unique Google tracking endpoints shunted to /dev/null.`);
    }, 1000);
  };

  return (
    <div className="p-4 md:p-8 h-full overflow-y-auto bg-slate-950/20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black neon-text text-white tracking-tighter uppercase">Google Sandbox</h1>
          <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">Isolation Layer 04 // Service Containerization</p>
        </div>
        
        <div className="flex flex-wrap gap-3">
            <button 
                onClick={sandboxAllApps}
                className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-cyan-600/20 text-cyan-400 font-black text-sm tracking-widest border border-cyan-500/30 hover:bg-cyan-600/40 transition-all"
            >
                <i className="fas fa-boxes-stacked"></i>
                SANDBOX_ALL
            </button>
            <button 
                onClick={shuntTrackers}
                className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-sm tracking-widest transition-all ${
                trackersBlocked 
                ? 'bg-orange-600 text-white shadow-[0_0_20px_rgba(234,88,12,0.4)]' 
                : 'bg-slate-800 text-slate-400 hover:text-white border border-orange-500/30'
                }`}
            >
                <i className="fas fa-microchip-ai"></i>
                {trackersBlocked ? 'TRACKERS_SHUNTED' : 'SHUNT_ALL_TRACKERS'}
            </button>
            <button 
                onClick={masterKillSwitch}
                className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-sm tracking-widest transition-all ${
                globalLock 
                ? 'bg-red-600 text-white shadow-[0_0_20px_rgba(220,38,38,0.4)]' 
                : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
            >
                <i className="fas fa-power-off"></i>
                {globalLock ? 'KILL_SWITCH: ACTIVE' : 'TOTAL_ISOLATION'}
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {apps.map(app => (
          <div key={app.id} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all group relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-1 h-full ${app.status === 'ISOLATED' || app.status === 'SHUNTED' ? 'bg-cyan-500' : 'bg-yellow-500'}`}></div>
            
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-slate-950 flex items-center justify-center border border-slate-800 group-hover:scale-110 transition-transform`}>
                <i className={`fas ${app.icon} text-xl ${app.color}`}></i>
              </div>
              <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${
                app.status === 'ISOLATED' ? 'text-cyan-400 border-cyan-500/30' : 
                app.status === 'SHUNTED' ? 'text-orange-400 border-orange-500/30 font-bold' :
                app.status === 'THREAT_BLOCKED' ? 'text-red-400 border-red-500/30 animate-pulse' : 
                'text-yellow-400 border-yellow-500/30'
              }`}>
                {app.status}
              </span>
            </div>

            <h3 className="font-bold text-white mb-1">{app.name}</h3>
            <div className="w-full bg-slate-950 h-1 rounded-full mb-4 overflow-hidden">
              <div className="h-full bg-red-600 transition-all duration-1000" style={{ width: `${app.threatLevel}%` }}></div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => toggleAppIsolation(app.id)}
                className="flex-1 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-300 uppercase tracking-tighter"
              >
                {app.status === 'ISOLATED' ? 'Relax' : 'Isolate'}
              </button>
              <button 
                onClick={() => stripLocation(app.name)}
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-cyan-900/40 text-slate-300 hover:text-cyan-400 transition-colors"
                title="Strip Location"
              >
                <i className="fas fa-location-dot text-xs"></i>
              </button>
              <button 
                onClick={() => purgeCache(app.name)}
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-red-900/40 text-slate-300 hover:text-red-400 transition-colors"
                title="Purge Data"
              >
                <i className="fas fa-trash-can text-xs"></i>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 backdrop-blur-xl">
        <h2 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <i className="fas fa-microchip text-cyan-500"></i>
          Sandbox Virtualization Engine Status
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800/50">
            <span className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Telemetry Leakage</span>
            <span className="text-2xl font-mono font-bold text-green-400">{trackersBlocked ? '0.00%' : '2.14%'}</span>
          </div>
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800/50">
            <span className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Process Entropy</span>
            <span className="text-2xl font-mono font-bold text-cyan-400">NOMINAL</span>
          </div>
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800/50">
            <span className="block text-[10px] text-slate-500 uppercase font-bold mb-1">RAM Scrambling</span>
            <span className="text-2xl font-mono font-bold text-purple-400">ACTIVE</span>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-[10px] font-bold text-slate-600 uppercase tracking-widest px-2">Sandboxing Activity Stream</h3>
          <div className="bg-black/40 rounded-xl p-4 font-mono text-[11px] h-40 overflow-y-auto space-y-1">
            {logs.length > 0 ? logs.map((log, i) => (
              <div key={i} className={`border-l-2 pl-3 py-1 ${log.includes('TRACKER') ? 'text-orange-400 border-orange-900' : 'text-cyan-500/70 border-cyan-900'}`}>
                {log}
              </div>
            )) : (
              <div className="text-slate-700 italic">Listening for sandbox events...</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GoogleSandbox;
