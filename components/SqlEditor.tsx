import React, { useState, useEffect } from 'react';

interface SqlEditorProps {
  onExecute: (sql: string) => void;
  initialValue?: string;
  error?: string | null;
}

export const SqlEditor: React.FC<SqlEditorProps> = ({ onExecute, initialValue = '', error }) => {
  const [query, setQuery] = useState(initialValue);

  // Update query if initialValue changes (e.g. from parent)
  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Execute on Ctrl+Enter or Cmd+Enter
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      onExecute(query);
    }
  };

  return (
    <div className="bg-white border-b border-slate-200 p-4 flex flex-col shadow-sm z-20">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>
          SQL Query Editor
        </h2>
        <div className="text-xs text-slate-400 hidden sm:block">
          Press <kbd className="font-sans px-1 py-0.5 bg-slate-100 border border-slate-300 rounded text-slate-500">Ctrl</kbd> + <kbd className="font-sans px-1 py-0.5 bg-slate-100 border border-slate-300 rounded text-slate-500">Enter</kbd> to run
        </div>
      </div>
      
      <div className="relative">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="SELECT * FROM table_name WHERE..."
          className="w-full h-32 p-3 bg-slate-900 text-indigo-300 font-mono text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-y outline-none"
          spellCheck={false}
        />
        <div className="absolute bottom-3 right-3 flex gap-2">
           <button
            onClick={() => setQuery('')}
            className="px-3 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-colors"
          >
            Clear
          </button>
          <button
            onClick={() => onExecute(query)}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wider rounded shadow-md transition-all active:scale-95 flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Run Query
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md flex items-start gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500 mt-0.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <span className="text-sm text-red-700 font-medium">{error}</span>
        </div>
      )}
    </div>
  );
};