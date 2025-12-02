import React, { useState, useEffect } from 'react';
import { TableInfo, ColumnInfo, QueryResult } from '../types';
import { getTableSchema, getTableData } from '../services/dbService';

interface QueryBuilderProps {
  tables: TableInfo[];
  onExecute: (sql: string) => void;
}

interface FilterRule {
  id: number;
  column: string;
  operator: string;
  value: string;
  connector: 'AND' | 'OR';
}

const OPERATORS = [
  { label: 'é igual a', value: '=' },
  { label: 'é diferente de', value: '!=' },
  { label: 'contém', value: 'LIKE' },
  { label: 'maior que', value: '>' },
  { label: 'menor que', value: '<' },
  { label: 'é nulo', value: 'IS NULL' },
  { label: 'não é nulo', value: 'IS NOT NULL' },
];

export const QueryBuilder: React.FC<QueryBuilderProps> = ({ tables, onExecute }) => {
  const [selectedTable, setSelectedTable] = useState('');
  const [columns, setColumns] = useState<ColumnInfo[]>([]);
  const [previewData, setPreviewData] = useState<QueryResult | null>(null);
  const [rules, setRules] = useState<FilterRule[]>([]);
  const [limit, setLimit] = useState(100);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Load columns and preview data when table changes
  useEffect(() => {
    if (selectedTable) {
      const cols = getTableSchema(selectedTable);
      setColumns(cols);
      
      // Get first 10 rows for preview
      const preview = getTableData(selectedTable, 10);
      setPreviewData(preview);
      
      setRules([]); // Reset rules
    } else {
      setColumns([]);
      setPreviewData(null);
    }
  }, [selectedTable]);

  const addRule = () => {
    setRules([...rules, { 
      id: Date.now(), 
      column: columns[0]?.name || '', 
      operator: '=', 
      value: '', 
      connector: 'AND' 
    }]);
  };

  const removeRule = (id: number) => {
    setRules(rules.filter(r => r.id !== id));
  };

  const updateRule = (id: number, field: keyof FilterRule, value: string) => {
    setRules(rules.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const handleCopyCell = (value: any) => {
    const textToCopy = String(value);
    navigator.clipboard.writeText(textToCopy);
    setCopyFeedback(`Copiado: ${textToCopy.substring(0, 20)}${textToCopy.length > 20 ? '...' : ''}`);
    setTimeout(() => setCopyFeedback(null), 2000);
  };

  const generateSql = () => {
    if (!selectedTable) return '';

    let sql = `SELECT * FROM "${selectedTable}"`;

    if (rules.length > 0) {
      const conditions = rules.map((rule, index) => {
        const prefix = index > 0 ? ` ${rule.connector} ` : 'WHERE ';
        
        let valuePart = `'${rule.value}'`;
        if (rule.operator === 'LIKE') valuePart = `'%${rule.value}%'`;
        if (rule.operator === 'IS NULL' || rule.operator === 'IS NOT NULL') valuePart = '';
        
        return `${prefix}"${rule.column}" ${rule.operator} ${valuePart}`;
      }).join('');
      
      sql += ` ${conditions}`;
    }

    sql += ` LIMIT ${limit}`;
    return sql;
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto">
      <div className="p-8 pb-0">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Construtor de Consultas</h2>
        <p className="text-slate-500 mb-6">Crie consultas complexas usando linguagem natural sem escrever código SQL.</p>
        
        {/* Step 1: Table Selection */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6">
          <label className="block text-sm font-bold text-slate-700 mb-2">1. Selecione a Tabela Principal</label>
          <select 
            value={selectedTable}
            onChange={(e) => setSelectedTable(e.target.value)}
            className="w-full md:w-1/2 p-3 bg-white/50 backdrop-blur-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
          >
            <option value="">-- Escolha uma tabela --</option>
            {tables.map(t => (
              <option key={t.name} value={t.name}>{t.name}</option>
            ))}
          </select>
        </div>

        {/* Preview Section */}
        {previewData && selectedTable && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-6 overflow-hidden animate-fadeIn">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-700">Pré-visualização de Dados (Primeiros 10 registros)</h3>
                <p className="text-xs text-slate-500">Clique em qualquer célula para copiar o valor para usar nos filtros.</p>
              </div>
              {copyFeedback && (
                <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full font-medium animate-pulse">
                  {copyFeedback}
                </span>
              )}
            </div>
            <div className="overflow-x-auto max-h-60">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-100 sticky top-0 z-10">
                  <tr>
                    {previewData.columns.map((col, idx) => (
                      <th key={idx} className="px-4 py-2 text-xs font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200 whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {previewData.values.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-indigo-50/50 transition-colors">
                      {row.map((cell, cIdx) => (
                        <td 
                          key={cIdx} 
                          className="px-4 py-2 text-xs text-slate-600 border-r border-slate-50 last:border-r-0 max-w-[200px] truncate cursor-pointer hover:bg-indigo-100 hover:text-indigo-800"
                          title="Clique para copiar"
                          onClick={() => handleCopyCell(cell)}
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
        )}

        {/* Step 2: Rules */}
        {selectedTable && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6 animate-fadeIn">
            <div className="flex justify-between items-center mb-4">
               <label className="block text-sm font-bold text-slate-700">2. Defina as Regras de Filtro</label>
               <button 
                onClick={addRule}
                className="text-sm bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg hover:bg-indigo-100 font-medium flex items-center gap-2 transition-colors"
               >
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                 Adicionar Regra
               </button>
            </div>

            {rules.length === 0 ? (
               <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                 Nenhuma regra definida. A consulta retornará todos os registros.
               </div>
            ) : (
              <div className="space-y-3">
                {rules.map((rule, index) => (
                  <div key={rule.id} className="flex flex-wrap md:flex-nowrap items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    
                    {index > 0 && (
                      <select 
                        value={rule.connector}
                        onChange={(e) => updateRule(rule.id, 'connector', e.target.value)}
                        className="w-20 p-2 text-sm bg-indigo-100/50 text-indigo-800 border-none rounded font-bold uppercase"
                      >
                        <option value="AND">E</option>
                        <option value="OR">OU</option>
                      </select>
                    )}

                    {index === 0 && <span className="text-sm font-bold text-slate-400 w-16 text-center">ONDE</span>}

                    <select 
                      value={rule.column}
                      onChange={(e) => updateRule(rule.id, 'column', e.target.value)}
                      className="flex-1 p-2 text-sm bg-white/50 border border-slate-300 rounded focus:border-indigo-500 outline-none"
                    >
                      {columns.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                    </select>

                    <select 
                      value={rule.operator}
                      onChange={(e) => updateRule(rule.id, 'operator', e.target.value)}
                      className="w-1/4 p-2 text-sm bg-white/50 border border-slate-300 rounded focus:border-indigo-500 outline-none"
                    >
                      {OPERATORS.map(op => <option key={op.value} value={op.value}>{op.label}</option>)}
                    </select>

                    {rule.operator !== 'IS NULL' && rule.operator !== 'IS NOT NULL' && (
                       <input 
                         type="text" 
                         value={rule.value}
                         onChange={(e) => updateRule(rule.id, 'value', e.target.value)}
                         placeholder="Valor..."
                         className="flex-1 p-2 text-sm bg-white/50 border border-slate-300 rounded focus:border-indigo-500 outline-none"
                       />
                    )}

                    <button 
                      onClick={() => removeRule(rule.id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                      title="Remover regra"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-4">
               <label className="text-sm text-slate-600">Limitar resultados:</label>
               <input 
                 type="number" 
                 value={limit}
                 onChange={(e) => setLimit(Number(e.target.value))}
                 className="w-24 p-2 text-sm bg-white/50 border border-slate-300 rounded"
               />
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto bg-white p-6 border-t border-slate-200 sticky bottom-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="w-full md:w-2/3 bg-slate-900 rounded-lg p-3 font-mono text-xs text-indigo-300 overflow-x-auto whitespace-pre">
            {generateSql() || '-- Selecione uma tabela para gerar SQL'}
          </div>
          <button
            disabled={!selectedTable}
            onClick={() => onExecute(generateSql())}
            className={`
              w-full md:w-auto px-6 py-3 rounded-xl font-bold text-white shadow-lg transition-all
              ${!selectedTable 
                ? 'bg-slate-300 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-500/30 active:scale-95'}
            `}
          >
            Executar Pesquisa
          </button>
        </div>
      </div>
    </div>
  );
};