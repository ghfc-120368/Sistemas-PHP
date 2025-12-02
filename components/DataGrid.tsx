import React from 'react';
import { QueryResult } from '../types';

interface DataGridProps {
  data: QueryResult | null;
  tableName: string;
  error: string | null;
}

export const DataGrid: React.FC<DataGridProps> = ({ data, tableName, error }) => {
  if (error) {
    return (
      <div className="h-full p-8 flex items-center justify-center bg-red-50">
        <div className="max-w-md text-center">
          <div className="text-red-500 mb-2">
             <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <h3 className="text-lg font-medium text-red-800">Erro ao Executar Consulta</h3>
          <p className="text-red-600 mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-full p-8 flex flex-col items-center justify-center bg-slate-50 text-slate-400">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 text-slate-300"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
        <p>Selecione uma tabela ou execute uma consulta para ver os dados.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Table Header / Info Bar */}
      <div className="px-6 py-3 border-b border-slate-200 bg-white flex justify-between items-center shadow-sm z-10">
        <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wide">
          <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
          {tableName}
        </h2>
        <div className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full border border-slate-200">
          Mostrando {data.values.length} linhas
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 sticky top-0 shadow-sm z-10">
            <tr>
              {data.columns.map((col, idx) => (
                <th 
                  key={idx} 
                  className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200 whitespace-nowrap bg-slate-50"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {data.values.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-indigo-50/50 transition-colors group">
                {row.map((cell, cellIdx) => (
                  <td 
                    key={cellIdx} 
                    className="px-6 py-3 text-sm text-slate-700 whitespace-nowrap border-r border-slate-50 last:border-r-0 max-w-xs truncate group-hover:border-slate-200/50 transition-colors"
                    title={cell === null ? 'NULL' : String(cell)}
                  >
                    {cell === null ? <span className="text-slate-300 text-xs uppercase font-bold bg-slate-50 px-1 rounded">NULL</span> : String(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};