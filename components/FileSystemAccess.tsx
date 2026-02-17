
import React, { useState } from 'react';

interface FileItem {
  name: string;
  type: 'dir' | 'file';
  size?: string;
  permissions: string;
  owner: string;
}

const FileSystemAccess: React.FC = () => {
  const [currentPath, setCurrentPath] = useState('/root');
  const [files, setFiles] = useState<FileItem[]>([
    { name: 'sys', type: 'dir', permissions: 'drwxr-xr-x', owner: 'root' },
    { name: 'data', type: 'dir', permissions: 'drwx------', owner: 'root' },
    { name: 'proc', type: 'dir', permissions: 'dr-xr-xr-x', owner: 'root' },
    { name: 'dev', type: 'dir', permissions: 'drwxr-xr-x', owner: 'root' },
    { name: 'vmlinuz', type: 'file', size: '8.4MB', permissions: '-rwxr-xr-x', owner: 'root' },
    { name: 'initrd.img', type: 'file', size: '24.2MB', permissions: '-rw-r--r--', owner: 'root' },
    { name: 'sentinel.conf', type: 'file', size: '1.2KB', permissions: '-rw-------', owner: 'root' },
    { name: 'system_log.bin', type: 'file', size: '412KB', permissions: '-rw-r-----', owner: 'root' },
  ]);

  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);

  const startScan = () => {
    setIsScanning(true);
    setScanProgress(0);
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  return (
    <div className="p-4 md:p-8 h-full flex flex-col bg-slate-950 font-mono">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white uppercase tracking-tighter neon-text">Root File Access</h1>
        <p className="text-slate-500 text-xs uppercase tracking-widest mt-1">Superuser access to all system partitions</p>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 backdrop-blur-md flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center gap-4 mb-6 bg-slate-950 p-3 rounded-xl border border-slate-800">
           <i className="fas fa-folder-open text-cyan-400"></i>
           <span className="text-cyan-500 text-sm font-bold">{currentPath}</span>
           <div className="flex-1"></div>
           <button 
             onClick={startScan}
             disabled={isScanning}
             className="px-4 py-1.5 bg-cyan-600/20 border border-cyan-500/50 text-cyan-400 text-[10px] font-black uppercase rounded-lg hover:bg-cyan-600/40 transition-all disabled:opacity-50"
           >
             {isScanning ? `SCANNING: ${scanProgress}%` : 'ROOT_DEEP_SCAN'}
           </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <table className="w-full text-left text-[11px]">
            <thead>
              <tr className="text-slate-600 border-b border-slate-800 uppercase tracking-widest">
                <th className="pb-3 font-black">Name</th>
                <th className="pb-3 font-black">Permissions</th>
                <th className="pb-3 font-black">Owner</th>
                <th className="pb-3 font-black">Size</th>
                <th className="pb-3 font-black text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-slate-400">
              {files.map((file, i) => (
                <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors group">
                  <td className="py-3 flex items-center gap-3">
                    <i className={`fas ${file.type === 'dir' ? 'fa-folder text-blue-400' : 'fa-file-code text-slate-500'} text-sm`}></i>
                    <span className="text-slate-200 font-bold">{file.name}</span>
                  </td>
                  <td className="py-3 text-cyan-500/70">{file.permissions}</td>
                  <td className="py-3">{file.owner}</td>
                  <td className="py-3">{file.size || '--'}</td>
                  <td className="py-3 text-right">
                    <button className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all"><i className="fas fa-trash-can"></i></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {isScanning && (
          <div className="mt-6">
            <div className="flex justify-between text-[10px] text-cyan-400 mb-2 uppercase font-black">
              <span>Deep Kernel Scrutiny Active</span>
              <span>{scanProgress}%</span>
            </div>
            <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
               <div className="h-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]" style={{ width: `${scanProgress}%` }}></div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default FileSystemAccess;
