import React, { useState, useEffect } from 'react';
import { TableInfo, QueryResult } from '../types';
import { downloadCSV, downloadJSON, downloadSQL } from '../services/exportService';

interface SqlEditorProps {
  onExecute: (sql: string) => void;
  initialValue?: string;
  error?: string | null;
  tables: TableInfo[];
  lastResult: QueryResult | null;
  onSaveQuery: (name: string, sql: string) => void;
}

const DIALECTS = ['SQLite', 'MySQL', 'Microsoft SQL Server', 'PostgreSQL'];

export const SqlEditor: React.FC<SqlEditorProps> = ({ 
  onExecute, 
  initialValue = '', 
  error, 
  tables,
  lastResult,
  onSaveQuery
}) => {
  const [query, setQuery] = useState(initialValue);
  const [selectedDialect, setSelectedDialect] = useState('SQLite');
  const [queryName, setQueryName] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [selectedTableHelper, setSelectedTableHelper] = useState('');

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      onExecute(query);
    }
  };

  const handleSave = () => {
    if (queryName.trim()) {
      onSaveQuery(queryName, query);
      setQueryName('');
      setShowSaveInput(false);
    }
  };

  const handleTableHelperChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const tableName = e.target.value;
    if (tableName) {
      const snippet = `SELECT * FROM "${tableName}" LIMIT 10`;
      setQuery(prev => prev ? `${prev}\n${snippet}` : snippet);
      setSelectedTableHelper('');
    }
  };

  const handleExport = (format: 'csv' | 'sql' | 'json') => {
    if (!lastResult) return;
    const filename = `resultado_consulta`;
    
    if (format === 'csv') downloadCSV(lastResult, filename);
    if (format === 'json') downloadJSON(lastResult, filename);
    if (format === 'sql') downloadSQL(lastResult, 'exportacao_tabela');
  };

  return (
    <div className="bg-white border-b border-slate-200 shadow-sm z-20 flex flex-col h-[50vh] min-h-[300px]">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-200">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Dialeto</span>
            <select 
              className="text-xs border border-slate-300 rounded px-2 py-1 bg-white/50 focus:ring-2 focus:ring-indigo-500 outline-none"
              value={selectedDialect}
              onChange={(e) => setSelectedDialect(e.target.value)}
            >
              {DIALECTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="h-4 w-px bg-slate-300"></div>

          <div className="flex items-center gap-2">
             <span className="text-xs font-bold text-slate-500 uppercase">Auxiliar</span>
             <select 
               className="text-xs border border-slate-300 rounded px-2 py-1 bg-white/50 focus:ring-2 focus:ring-indigo-500 outline-none w-32"
               value={selectedTableHelper}
               onChange={handleTableHelperChange}
             >
               <option value="">Inserir Tabela...</option>
               {tables.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
             </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {showSaveInput ? (
            <div className="flex items-center gap-1 animate-fadeIn">
              <input 
                type="text" 
                placeholder="Nome da Consulta..." 
                className="text-xs border border-indigo-300 rounded px-2 py-1 outline-none w-32 bg-white/50"
                value={queryName}
                onChange={(e) => setQueryName(e.target.value)}
                autoFocus
              />
              <button onClick={handleSave} className="p-1 text-green-600 hover:bg-green-50 rounded" title="Salvar">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </button>
              <button onClick={() => setShowSaveInput(false)} className="p-1 text-red-600 hover:bg-red-50 rounded" title="Cancelar">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          ) : (
             <button 
              onClick={() => setShowSaveInput(true)}
              className="text-xs flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-300 text-slate-600 hover:text-indigo-600 hover:border-indigo-300 rounded shadow-sm transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              Salvar
            </button>
          )}
        </div>
      </div>
      
      {/* Editor Area */}
      <div className="relative flex-1 bg-slate-900 group">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`-- Escreva sua consulta ${selectedDialect} aqui\nSELECT * FROM table_name WHERE id = 1;`}
          className="w-full h-full p-4 bg-slate-900 text-indigo-300 font-mono text-sm focus:ring-0 border-none resize-none outline-none leading-relaxed"
          spellCheck={false}
        />
        
        {/* Execution Button Floating */}
        <div className="absolute bottom-4 right-4 flex gap-2">
           <button
            onClick={() => setQuery('')}
            className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors backdrop-blur-sm"
          >
            Limpar
          </button>
          <button
            onClick={() => onExecute(query)}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-lg hover:shadow-indigo-500/30 transition-all active:scale-95 flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            Executar (Ctrl+Enter)
          </button>
        </div>
      </div>

      {/* Export & Status Bar */}
      {lastResult && !error && (
        <div className="bg-slate-50 px-4 py-2 flex justify-between items-center border-t border-slate-200">
           <span className="text-xs text-slate-500 font-mono">
             Resultados: <strong>{lastResult.values.length}</strong> linhas, <strong>{lastResult.columns.length}</strong> colunas
           </span>
           <div className="flex items-center gap-2">
             <span className="text-xs font-bold text-slate-400 uppercase">Exportar:</span>
             <button onClick={() => handleExport('csv')} className="px-3 py-1 text-xs bg-white border border-slate-300 hover:bg-green-50 hover:text-green-700 hover:border-green-300 rounded shadow-sm text-slate-600 transition-colors">CSV</button>
             <button onClick={() => handleExport('sql')} className="px-3 py-1 text-xs bg-white border border-slate-300 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 rounded shadow-sm text-slate-600 transition-colors">SQL</button>
             <button onClick={() => handleExport('json')} className="px-3 py-1 text-xs bg-white border border-slate-300 hover:bg-yellow-50 hover:text-yellow-700 hover:border-yellow-300 rounded shadow-sm text-slate-600 transition-colors">JSON</button>
           </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border-t border-red-200 flex items-start gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500 mt-0.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <span className="text-sm text-red-700 font-medium font-mono">{error}</span>
        </div>
      )}
    </div>
  );
};