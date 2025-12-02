import React from 'react';
import { TableInfo, ViewMode } from '../types';

interface DashboardProps {
  fileName: string;
  tables: TableInfo[];
  onNavigate: (view: ViewMode, tableName?: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ fileName, tables, onNavigate }) => {
  const totalRows = tables.reduce((acc, curr) => acc + (curr.rowCount || 0), 0);

  return (
    <div className="p-8 h-full overflow-y-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Visão Geral</h1>
        <p className="text-slate-500 mt-2">Arquivo carregado: <span className="font-mono bg-slate-200 px-2 py-0.5 rounded text-slate-700">{fileName}</span></p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Card 1 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
           <div className="p-4 bg-blue-50 text-blue-600 rounded-xl">
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
           </div>
           <div>
             <div className="text-sm text-slate-500 font-medium">Total de Tabelas</div>
             <div className="text-2xl font-bold text-slate-800">{tables.length}</div>
           </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
           <div className="p-4 bg-emerald-50 text-emerald-600 rounded-xl">
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></svg>
           </div>
           <div>
             <div className="text-sm text-slate-500 font-medium">Total de Registros</div>
             <div className="text-2xl font-bold text-slate-800">{totalRows.toLocaleString('pt-BR')}</div>
           </div>
        </div>

        {/* Card 3 - Action */}
        <button 
          onClick={() => onNavigate('builder')}
          className="bg-indigo-600 p-6 rounded-2xl border border-indigo-600 shadow-lg shadow-indigo-200 flex items-center justify-between group hover:bg-indigo-700 transition-all text-left"
        >
           <div>
             <div className="text-indigo-200 font-medium mb-1">Nova Análise</div>
             <div className="text-xl font-bold text-white">Criar Consulta Visual</div>
           </div>
           <div className="p-3 bg-white/10 rounded-full group-hover:bg-white/20 transition-colors text-white">
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
           </div>
        </button>
      </div>

      <h2 className="text-lg font-bold text-slate-800 mb-4">Estrutura do Banco</h2>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Nome da Tabela</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Registros</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tables.map((t) => (
              <tr key={t.name} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-700">{t.name}</td>
                <td className="px-6 py-4 text-slate-500 font-mono text-sm">{t.rowCount?.toLocaleString('pt-BR')}</td>
                <td className="px-6 py-4 text-right">
                   <button 
                    onClick={() => onNavigate('explorer', t.name)}
                    className="text-indigo-600 hover:text-indigo-800 text-sm font-medium hover:underline"
                   >
                     Explorar
                   </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};