
import React, { useState, useEffect, useRef } from 'react';
import { TerminalOutput } from './components/TerminalOutput';
import { translateBashToCmd } from './services/geminiService';
import { HistoryItem, TranslationResult } from './types';

const App: React.FC = () => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('bash2cmd_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history");
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('bash2cmd_history', JSON.stringify(history));
  }, [history]);

  const handleTranslate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    setLoading(true);
    setError(null);
    try {
      const data = await translateBashToCmd(input);
      setResult(data);
      
      const newItem: HistoryItem = {
        ...data,
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
      };
      
      setHistory(prev => [newItem, ...prev.slice(0, 49)]); // Keep last 50
    } catch (err: any) {
      setError(err.message || "Failed to translate command. Please check your API key.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleTranslate();
    }
  };

  const clearHistory = () => {
    if (window.confirm("Clear all history?")) {
      setHistory([]);
      localStorage.removeItem('bash2cmd_history');
    }
  };

  const loadFromHistory = (item: HistoryItem) => {
    setInput(item.bash);
    setResult(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/20">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Bash2CMD</h1>
            <p className="text-xs text-slate-400 font-medium">Cross-Platform Shell Translator</p>
          </div>
        </div>
        <div className="hidden sm:block">
           <span className="px-3 py-1 bg-slate-800 rounded-full text-[10px] text-slate-400 font-mono border border-slate-700">
             v1.0.0-Flash
           </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 space-y-8">
        {/* Input Section */}
        <section className="space-y-4">
          <div className="relative">
            <label className="block text-sm font-medium text-slate-400 mb-2 px-1">Bash Command</label>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. ls -la | grep '.txt' or find . -name '*.log' -delete"
              className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-4 mono text-emerald-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600 shadow-inner"
            />
            <button
              onClick={() => handleTranslate()}
              disabled={loading || !input.trim()}
              className="absolute bottom-4 right-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg font-semibold flex items-center gap-2 transition-all shadow-lg active:scale-95"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Translating...
                </>
              ) : (
                <>
                  Translate
                  <kbd className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded border border-white/20 bg-white/10">
                    ↵
                  </kbd>
                </>
              )}
            </button>
          </div>
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm flex items-center gap-2">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              {error}
            </div>
          )}
        </section>

        {/* Results Section */}
        {result && (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <span className="w-2 h-6 bg-blue-500 rounded-full"></span>
              Translation Result
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <TerminalOutput label="CMD" command={result.cmd} accentColor="text-blue-400" />
              </div>
              <div>
                <TerminalOutput label="PowerShell" command={result.powershell} accentColor="text-cyan-400" bgColor="bg-slate-900" />
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-slate-800/50 rounded-xl p-6 border border-slate-700">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                   <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                   Explanation
                </h3>
                <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed">
                  {result.explanation}
                </div>
              </div>

              {result.caveats && (
                <div className="bg-amber-950/20 rounded-xl p-6 border border-amber-900/50">
                  <h3 className="text-sm font-bold text-amber-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    Caveats
                  </h3>
                  <p className="text-sm text-amber-200/80 italic leading-relaxed">
                    {result.caveats}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* History Section */}
        <section className="border-t border-slate-800 pt-10">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
               <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
               Recent History
            </h2>
            {history.length > 0 && (
              <button 
                onClick={clearHistory}
                className="text-xs text-slate-500 hover:text-red-400 transition-colors"
              >
                Clear All
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/40 rounded-2xl border-2 border-dashed border-slate-800">
               <p className="text-slate-500 text-sm italic">No recent translations found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => loadFromHistory(item)}
                  className="group bg-slate-900/60 hover:bg-slate-800 border border-slate-800 p-4 rounded-xl cursor-pointer transition-all flex items-center justify-between"
                >
                  <div className="flex-1 min-w-0 mr-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Bash</span>
                      <p className="text-sm font-mono text-emerald-400 truncate">{item.bash}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">CMD</span>
                      <p className="text-xs font-mono text-slate-400 truncate">{item.cmd}</p>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <span className="text-[10px] text-slate-600">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <svg className="w-4 h-4 text-slate-700 group-hover:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-slate-950/80 backdrop-blur-sm border-t border-slate-800 py-3">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
            Powered by Gemini AI • High Fidelity Translation Engine
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
