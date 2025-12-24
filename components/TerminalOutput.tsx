
import React, { useState } from 'react';

interface TerminalOutputProps {
  label: string;
  command: string;
  bgColor?: string;
  accentColor?: string;
}

export const TerminalOutput: React.FC<TerminalOutputProps> = ({ 
  label, 
  command, 
  bgColor = "bg-slate-900", 
  accentColor = "text-emerald-400" 
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`rounded-lg overflow-hidden border border-slate-700 shadow-xl mb-4`}>
      <div className="bg-slate-800 px-4 py-2 flex justify-between items-center border-b border-slate-700">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</span>
        <button 
          onClick={handleCopy}
          className="text-xs text-slate-400 hover:text-white transition-colors flex items-center gap-1"
        >
          {copied ? (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
              Copy
            </>
          )}
        </button>
      </div>
      <div className={`${bgColor} p-4 mono text-sm min-h-[60px] overflow-x-auto whitespace-pre-wrap break-all ${accentColor}`}>
        <span className="mr-2 opacity-50 select-none">{label === 'Bash' ? '$' : '>'}</span>
        {command}
      </div>
    </div>
  );
};
