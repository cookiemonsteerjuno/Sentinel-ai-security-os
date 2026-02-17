
import React, { useState } from 'react';

interface CommandItem {
  cmd: string;
  description: string;
  category: 'CLI_CORE' | 'SENTINEL_AUTO' | 'HARDWARE_HOOKS';
  params?: string;
}

const COMMAND_LIST: CommandItem[] = [
  // CLI CORE
  { cmd: 'am start', description: 'Initialize a specific activity in a secure sandbox.', category: 'CLI_CORE', params: '<PKG_NAME>' },
  { cmd: 'am monitor', description: 'Monitor system events and intercept overlay attempts.', category: 'CLI_CORE' },
  { cmd: 'pm list', description: 'List all packages with their security context levels.', category: 'CLI_CORE' },
  { cmd: 'pm clear', description: 'Wipe volatile data and caches for a specific app.', category: 'CLI_CORE', params: '<PKG_NAME>' },
  { cmd: 'whoami', description: 'Check the current root authority and context.', category: 'CLI_CORE' },
  { cmd: 'ls', description: 'List active mounts and protected system directories.', category: 'CLI_CORE', params: '[PATH]' },
  
  // SENTINEL AUTO
  { cmd: 'ui block-widgets', description: 'Intercept and neutralize all home screen widgets.', category: 'SENTINEL_AUTO' },
  { cmd: 'ui lockdown-settings', description: 'Revoke access to sub-settings and developer options.', category: 'SENTINEL_AUTO' },
  { cmd: 'ui lock-notifications', description: 'Enforce absolute privacy on the lock screen UI.', category: 'SENTINEL_AUTO' },
  { cmd: 'security block-audio-pair', description: 'Isolate media streams and block wireless pairing.', category: 'SENTINEL_AUTO' },
  { cmd: 'security shunt-trackers', description: 'Blackhole all telemetry and tracker domains.', category: 'SENTINEL_AUTO' },
  
  // HARDWARE HOOKS
  { cmd: 'hw pen-lock', description: 'Kill S-Pen air command service and digitizer hover.', category: 'HARDWARE_HOOKS' },
  { cmd: 'hw net-kill-in', description: 'Enforce drop rule for all inbound network traffic.', category: 'HARDWARE_HOOKS' },
  { cmd: 'hw share-shunt', description: 'Block Quick Share and Nearby Share beaconing.', category: 'HARDWARE_HOOKS' },
  { cmd: 'hw cast-shunt', description: 'Block Smart View and all wireless display protocols.', category: 'HARDWARE_HOOKS' },
  { cmd: 'hw id-spoof', description: 'Inject ephemeral hardware identifiers (IMEI/SN).', category: 'HARDWARE_HOOKS' },
];

const CommandReference: React.FC = () => {
  const [filter, setFilter] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string | 'ALL'>('ALL');

  const filteredCommands = COMMAND_LIST.filter(item => {
    const matchesFilter = item.cmd.includes(filter) || item.description.toLowerCase().includes(filter.toLowerCase());
    const matchesCategory = activeCategory === 'ALL' || item.category === activeCategory;
    return matchesFilter && matchesCategory;
  });

  const copyCommand = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    alert(`Copied: ${cmd}`);
  };

  return (
    <div className="p-4 md:p-8 h-full overflow-y-auto bg-slate-950 font-mono">
      <div className="mb-10">
        <h1 className="text-3xl font-black text-white uppercase tracking-tighter neon-text">Command Dictionary</h1>
        <p className="text-slate-500 text-xs uppercase tracking-widest mt-1">Official Sentinel OS Security Manual</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-600"></i>
          <input 
            type="text" 
            placeholder="Search command or description..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-6 py-4 text-white focus:outline-none focus:border-cyan-500 text-sm transition-all"
          />
        </div>
        <div className="flex gap-2">
          {['ALL', 'CLI_CORE', 'SENTINEL_AUTO', 'HARDWARE_HOOKS'].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                activeCategory === cat 
                ? 'bg-cyan-600 border-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]' 
                : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-600'
              }`}
            >
              {cat.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredCommands.length > 0 ? filteredCommands.map((item, idx) => (
          <div 
            key={idx} 
            className="group bg-slate-900/60 border border-slate-800 rounded-2xl p-6 hover:border-cyan-500/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start mb-3">
                <code className="text-cyan-400 font-bold text-lg tracking-tighter">
                  {item.cmd} <span className="text-slate-600 text-sm">{item.params}</span>
                </code>
                <span className={`text-[9px] font-black px-2 py-0.5 rounded border ${
                  item.category === 'CLI_CORE' ? 'text-blue-400 border-blue-500/30' :
                  item.category === 'SENTINEL_AUTO' ? 'text-purple-400 border-purple-500/30' :
                  'text-red-400 border-red-500/30'
                }`}>
                  {item.category}
                </span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed mb-6">
                {item.description}
              </p>
            </div>
            
            <button 
              onClick={() => copyCommand(item.cmd)}
              className="flex items-center gap-2 text-[10px] font-black text-slate-600 hover:text-cyan-400 uppercase tracking-widest transition-colors self-start"
            >
              <i className="fas fa-copy"></i> Copy to Terminal
            </button>
          </div>
        )) : (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-800 rounded-3xl">
             <i className="fas fa-ghost text-4xl text-slate-800 mb-4"></i>
             <p className="text-slate-600 font-bold uppercase tracking-widest">No matching commands found in archive.</p>
          </div>
        )}
      </div>

      <div className="mt-12 p-6 bg-slate-900/40 border border-slate-800 rounded-3xl">
         <h3 className="text-xs font-black text-cyan-500 uppercase tracking-widest mb-4 flex items-center gap-2">
           <i className="fas fa-circle-info"></i> Usage Protocol
         </h3>
         <p className="text-xs text-slate-500 leading-relaxed font-sans">
           Commands marked with <span className="text-red-400 font-bold">HARDWARE_HOOKS</span> require OMEGA level root privileges. 
           Automation routines marked as <span className="text-purple-400 font-bold">SENTINEL_AUTO</span> can be triggered via natural language in the Command Orchestrator. 
           Terminal commands must be entered verbatim in the System Shell.
         </p>
      </div>
    </div>
  );
};

export default CommandReference;
