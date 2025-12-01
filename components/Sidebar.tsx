import React from 'react';
import { TableInfo } from '../types';

interface SidebarProps {
  tables: TableInfo[];
  selectedTable: string | null;
  onSelectTable: (tableName: string) => void;
  onSelectQueryMode: () => void;
  isQueryMode: boolean;
  fileName: string;
  onReset: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  tables, 
  selectedTable, 
  onSelectTable, 
  onSelectQueryMode,
  isQueryMode,
  fileName, 
  onReset 
}) => {
  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-full border-r border-slate-800 flex-shrink-0">
      <div className="p-4 border-b border-slate-800 bg-slate-950">
        <div className="flex items-center gap-2 mb-1 text-white font-bold">
           <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-400"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
           <span>SQLite Explorer</span>
        </div>
        <div className="text-xs text-slate-500 truncate" title={fileName}>
          {fileName}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        <div className="px-4 py-2">
           <button
            onClick={onSelectQueryMode}
            className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 rounded-lg transition-colors border border-transparent ${
              isQueryMode
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-slate-300 hover:bg-slate-800 hover:text-white border-slate-800'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>
            <span>SQL Query</span>
          </button>
        </div>

        <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mt-2">
          Tables ({tables.length})
        </div>
        <ul>
          {tables.map((table) => (
            <li key={table.name}>
              <button
                onClick={() => onSelectTable(table.name)}
                className={`w-full text-left px-4 py-2 text-sm flex justify-between items-center hover:bg-slate-800 transition-colors ${
                  selectedTable === table.name && !isQueryMode
                    ? 'bg-indigo-600/20 text-indigo-300 border-r-2 border-indigo-500' 
                    : 'text-slate-400'
                }`}
              >
                <span className="truncate">{table.name}</span>
                {table.rowCount !== undefined && (
                  <span className="text-xs text-slate-600 bg-slate-900 px-1.5 py-0.5 rounded-full ml-2">
                    {table.rowCount.toLocaleString()}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={onReset}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Close Database
        </button>
      </div>
    </div>
  );
};