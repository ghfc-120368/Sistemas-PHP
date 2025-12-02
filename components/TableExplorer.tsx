import React from 'react';
import { TableInfo, QueryResult } from '../types';
import { DataGrid } from './DataGrid';

interface TableExplorerProps {
  tables: TableInfo[];
  selectedTable: string | null;
  onSelectTable: (tableName: string) => void;
  data: QueryResult | null;
  error: string | null;
}

export const TableExplorer: React.FC<TableExplorerProps> = ({ 
  tables, 
  selectedTable, 
  onSelectTable, 
  data, 
  error 
}) => {
  return (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4 shadow-sm z-10">
        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/></svg>
        </div>
        <div>
           <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide">Explorador de Dados</h2>
           <p className="text-xs text-slate-500">Selecione uma tabela para visualizar seus registros</p>
        </div>
        
        <div className="h-8 w-px bg-slate-200 mx-2"></div>

        <select 
          className="bg-white/50 backdrop-blur-sm border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 outline-none min-w-[250px] transition-all hover:border-indigo-300"
          value={selectedTable || ''}
          onChange={(e) => onSelectTable(e.target.value)}
        >
          {tables.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
        </select>
      </div>
      
      <div className="flex-1 overflow-hidden relative">
        <DataGrid 
          data={data} 
          tableName={selectedTable || 'Nenhuma Tabela Selecionada'} 
          error={error} 
        />
      </div>
    </div>
  );
};