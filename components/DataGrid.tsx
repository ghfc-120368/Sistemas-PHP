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
      <div className="flex-1 p-8 flex items-center justify-center bg-red-50">
        <div className="max-w-md text-center">
          <div className="text-red-500 mb-2">
             <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <h3 className="text-lg font-medium text-red-800">Error Executing Query</h3>
          <p className="text-red-600 mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center bg-slate-50 text-slate-400">
        <p>No data returned for this table.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white">
      <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center shadow-sm z-10">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-500"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
          {tableName}
        </h2>
        <div className="text-sm text-slate-500">
          Showing first {data.values.length} rows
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
              <tr key={rowIdx} className="hover:bg-indigo-50/50 transition-colors">
                {row.map((cell, cellIdx) => (
                  <td 
                    key={cellIdx} 
                    className="px-6 py-3 text-sm text-slate-700 whitespace-nowrap border-r border-slate-50 last:border-r-0 max-w-xs truncate"
                    title={cell === null ? 'NULL' : String(cell)}
                  >
                    {cell === null ? <span className="text-slate-300 italic">NULL</span> : String(cell)}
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