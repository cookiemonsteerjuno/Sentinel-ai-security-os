
import React, { useState, useRef, useEffect } from 'react';
import { generateChatResponse, generateSpeech } from '../services/gemini';
import { decodeAudioData } from '../utils/audioUtils';
import { ChatMessage } from '../types';
import { VOICES } from '../constants';

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'system' | 'error' | 'ai';
  text: string;
  timestamp: string;
}

const ChatInterface: React.FC = () => {
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: '1', type: 'system', text: 'Sentinel Kernel v3.2.0-secure loaded.', timestamp: new Date().toLocaleTimeString() },
    { id: '2', type: 'system', text: 'Type "help" for a list of system commands.', timestamp: new Date().toLocaleTimeString() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [thinkingMode, setThinkingMode] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [lines]);

  const addLine = (text: string, type: TerminalLine['type'] = 'output') => {
    setLines(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      type,
      text,
      timestamp: new Date().toLocaleTimeString('en-GB')
    }]);
  };

  const executeSystemCommand = async (cmd: string): Promise<boolean> => {
    const args = cmd.trim().split(/\s+/);
    const base = args[0].toLowerCase();

    switch (base) {
      case 'help':
        addLine('AVAILABLE COMMANDS:', 'system');
        addLine('  am [start|force-stop|broadcast|monitor] - Activity Manager');
        addLine('  pm [list|clear] - Package Manager');
        addLine('  ls - List active sandbox mounts');
        addLine('  whoami - Display current security context');
        addLine('  clear - Clear terminal buffer');
        addLine('  reboot - Restart Sentinel Kernel');
        return true;

      case 'clear':
        setLines([]);
        return true;

      case 'whoami':
        addLine('sentinel_root_auth_v3 (uid=0, gid=0, groups=0, context=u:r:sentinel:s0)');
        return true;

      case 'ls':
        addLine('drwxr-xr-x  root  root  /data/sandbox/google_services');
        addLine('drwxr-xr-x  root  root  /data/sandbox/com.android.chrome');
        addLine('drwx------  root  root  /mnt/secure/identity_vault');
        return true;

      case 'am':
        const sub = args[1];
        if (sub === 'start') {
          addLine(`[AM] Starting activity: ${args[2] || 'com.sentinel.launcher'}`);
          addLine('[AM] Activity initialized in protected memory space.');
        } else if (sub === 'force-stop') {
          addLine(`[AM] Force stopping process: ${args[2] || 'unknown'}`);
          addLine('[AM] Process killed. Volatile memory purged.');
        } else if (sub === 'broadcast') {
          addLine(`[AM] Sending system-wide broadcast: ${args[args.indexOf('-a') + 1] || 'android.intent.action.BOOT_COMPLETED'}`);
        } else if (sub === 'monitor') {
          addLine('[AM] Monitoring Activity Manager... (Ctrl+C to stop)');
          addLine('[MON] App "Chrome" attempted overlay - BLOCKED');
        } else {
          addLine('Usage: am [start|force-stop|broadcast|monitor]', 'error');
        }
        return true;

      case 'reboot':
        addLine('Initiating kernel shutdown...', 'system');
        setTimeout(() => window.location.reload(), 1000);
        return true;

      default:
        return false; // Fall through to AI
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const currentInput = input;
    setHistory(prev => [currentInput, ...prev].slice(0, 50));
    setHistoryIdx(-1);
    setInput('');
    addLine(currentInput, 'input');

    const wasSystemCmd = await executeSystemCommand(currentInput);
    
    if (!wasSystemCmd) {
      setLoading(true);
      try {
        const aiHistory = lines
          .filter(l => l.type === 'input' || l.type === 'ai')
          .map(l => ({
            role: l.type === 'input' ? 'user' : 'model',
            parts: [{ text: l.text }]
          }));

        const responseText = await generateChatResponse(currentInput, aiHistory, thinkingMode);
        addLine(responseText, 'ai');
      } catch (error) {
        addLine('Kernel Link Error: Check API connection.', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const nextIdx = historyIdx + 1;
      if (nextIdx < history.length) {
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = historyIdx - 1;
      if (nextIdx >= 0) {
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      } else {
        setHistoryIdx(-1);
        setInput('');
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-black text-cyan-500 font-mono text-sm">
      {/* CLI Header */}
      <div className="p-2 border-b border-cyan-900 bg-slate-950 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
          <i className="fas fa-terminal text-xs animate-pulse"></i>
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-70">Sentinel Shell v3.2</span>
        </div>
        <div className="flex gap-4">
           <button 
             onClick={() => setThinkingMode(!thinkingMode)}
             className={`text-[9px] font-bold px-2 py-0.5 rounded border transition-colors ${thinkingMode ? 'border-purple-500 text-purple-400 bg-purple-900/10' : 'border-slate-800 text-slate-600'}`}
           >
             AI_HEURISTICS: {thinkingMode ? 'ON' : 'OFF'}
           </button>
           <div className="text-[10px] opacity-40">SESSION_ID: {Math.random().toString(36).substr(2, 6).toUpperCase()}</div>
        </div>
      </div>

      {/* Terminal Output */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_100%)] from-cyan-950/10"
      >
        <div className="space-y-1">
          {lines.map((line) => (
            <div key={line.id} className="group flex gap-3">
              <span className="opacity-20 select-none text-[10px] w-16 shrink-0">[{line.timestamp}]</span>
              <div className="flex gap-2 min-w-0 flex-1">
                {line.type === 'input' && <span className="text-cyan-400 font-bold shrink-0">sentinel@root:/#</span>}
                {line.type === 'ai' && <span className="text-purple-400 font-bold shrink-0">SENTINEL_AI:</span>}
                {line.type === 'error' && <span className="text-red-500 font-bold shrink-0">[ERR]</span>}
                {line.type === 'system' && <span className="text-yellow-500 font-bold shrink-0">[SYS]</span>}
                <span className={`break-words whitespace-pre-wrap ${
                  line.type === 'ai' ? 'text-slate-300 italic' : 
                  line.type === 'error' ? 'text-red-400' : 
                  line.type === 'input' ? 'text-white font-bold' : 'text-cyan-500/90'
                }`}>
                  {line.text}
                </span>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3 py-1">
               <span className="opacity-20 text-[10px] w-16 shrink-0">[{new Date().toLocaleTimeString('en-GB')}]</span>
               <div className="flex items-center gap-2">
                 <span className="text-purple-400 font-bold">SENTINEL_AI:</span>
                 <div className="flex gap-1">
                   <div className="w-1.5 h-1.5 bg-purple-500 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                   <div className="w-1.5 h-1.5 bg-purple-500 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                   <div className="w-1.5 h-1.5 bg-purple-500 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                 </div>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* CLI Input */}
      <div className="p-3 bg-slate-950 border-t border-cyan-900/50">
        <div className="flex items-center gap-3">
          <span className="text-cyan-400 font-bold shrink-0">sentinel@root:/#</span>
          <input
            ref={inputRef}
            type="text"
            autoFocus
            className="flex-1 bg-transparent border-none outline-none text-white caret-cyan-500 font-mono text-sm"
            placeholder="system_cmd_pending_"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
              handleKeyDown(e);
            }}
          />
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #083344; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #0e7490; }
      `}</style>
    </div>
  );
};

export default ChatInterface;
