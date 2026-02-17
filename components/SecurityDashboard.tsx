
import React, { useState, useMemo } from 'react';

type ModuleStatus = 'ACTIVE' | 'BLOCKED' | 'LOCKED' | 'NETWORK_LOCKED' | 'SHARE_BLOCKED' | 'PEN_DISABLED' | 'SHUNTED' | 'VIRTUALIZED' | 'GRANTED' | 'ENFORCED' | 'PERMITTED' | 'SUPPRESSED';

interface SecurityModule {
  id: string;
  title: string;
  icon: string;
  status: ModuleStatus;
  description: string;
  details: string;
}

const SecurityCard: React.FC<{ 
  module: SecurityModule;
  onShowDetails: (module: SecurityModule) => void;
}> = ({ module, onShowDetails }) => {
  return (
    <div 
      className={`p-6 rounded-3xl border border-slate-800 bg-slate-900/40 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] cursor-pointer group hover:border-cyan-500/50`}
      onClick={() => onShowDetails(module)}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <i className={`fas ${module.icon} text-xl text-cyan-400`}></i>
          <h3 className="font-bold text-lg text-white">{module.title}</h3>
        </div>
        <span className={`text-[9px] font-mono px-2 py-1 rounded border ${
          module.status === 'BLOCKED' || module.status === 'SHUNTED' || module.status === 'SUPPRESSED'
          ? 'text-red-400 border-red-500/30 bg-red-950/20' 
          : 'text-cyan-400 border-cyan-500/30'
        }`}>
          {module.status}
        </span>
      </div>
      <p className="text-sm text-slate-400 leading-snug">{module.description}</p>
    </div>
  );
};

const SecurityDashboard: React.FC = () => {
  const [selectedModule, setSelectedModule] = useState<SecurityModule | null>(null);

  const modules = useMemo<SecurityModule[]>(() => [
    {
      id: 'admin_priv',
      title: "Root Authority",
      icon: "fa-crown",
      status: "GRANTED",
      description: "App running with UID=0 (Root). Admin privileges active for all hardware hooks.",
      details: "Sentinel has gained superuser access to the system kernel, allowing direct manipulation of low-level device drivers and memory pages."
    },
    {
      id: 'smart_view',
      title: "Smart View Shunt",
      icon: "fa-tv",
      status: "BLOCKED",
      description: "Screen mirroring and casting protocols (Miracast/Google Cast) are shunted to ground.",
      details: "Sentinel intercepts DisplayManager requests for virtual displays and terminates all wireless screen broadcasting services."
    },
    {
      id: 'lock_screen',
      title: "Lock Screen Guard",
      icon: "fa-lock",
      status: "SUPPRESSED",
      description: "Hiding all notification content on secure lock screen. Privacy breach neutralized.",
      details: "Kernel hook intercepts notification delivery to the lock screen UI, forcing a 'Sensitive Content Hidden' state for all apps."
    },
    {
      id: 'pen_guard',
      title: "S-Pen Guard",
      icon: "fa-pen-nib",
      status: "PEN_DISABLED",
      description: "Blocking all S-Pen commands and Air Command menus. Neutralizing digitizer hover events.",
      details: "Sentinel terminates air command services and suppresses floating UI layers associated with digitizer hover states."
    },
    {
      id: 'net_shield',
      title: "Network Isolation",
      icon: "fa-network-wired",
      status: "NETWORK_LOCKED",
      description: "Blocking all unauthorized inbound network traffic. Firewall locked to outbound-only.",
      details: "Mandatory inbound packet inspection active. All ports dropped by default unless whitelisted for secure comms."
    },
    {
      id: 'quick_share_shield',
      title: "Quick Share Shield",
      icon: "fa-share-nodes",
      status: "SHARE_BLOCKED",
      description: "Blocking Quick Share and Nearby Share discovery. Wireless beaconing neutralized.",
      details: "Disables Bluetooth GATT server discovery and P2P-WiFi intents specifically for sharing protocols."
    }
  ], []);

  return (
    <div className="p-4 md:p-8 h-full overflow-y-auto bg-slate-950">
      {selectedModule && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-8 max-w-xl w-full shadow-2xl">
            <h2 className="text-2xl font-black uppercase text-white tracking-tighter mb-4 text-cyan-400">{selectedModule.title}</h2>
            <p className="text-slate-300 font-mono text-sm leading-relaxed mb-6">{selectedModule.details}</p>
            <button onClick={() => setSelectedModule(null)} className="w-full py-3 bg-cyan-600 text-white font-bold rounded-xl uppercase tracking-widest text-xs">Close Analysis</button>
          </div>
        </div>
      )}

      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tighter text-white neon-text">Sentinel Dashboard</h1>
          <p className="text-slate-500 text-xs font-mono">System Enforcement Level: OMEGA (ROOT)</p>
        </div>
        <div className="bg-green-950/30 border border-green-500/20 px-4 py-2 rounded-xl flex items-center gap-3">
           <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
           <span className="text-[10px] font-black text-green-400 uppercase tracking-widest">Admin Privileges Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modules.map(module => (
          <SecurityCard key={module.id} module={module} onShowDetails={setSelectedModule} />
        ))}
      </div>
    </div>
  );
};

export default SecurityDashboard;
