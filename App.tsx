import React, { useState, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { Sidebar } from './components/Sidebar';
import { DataGrid } from './components/DataGrid';
import { SqlEditor } from './components/SqlEditor';
import { Dashboard } from './components/Dashboard';
import { QueryBuilder } from './components/QueryBuilder';
import { TableExplorer } from './components/TableExplorer';
import { initDatabase, getTables, getTableData, closeDatabase, executeQuery } from './services/dbService';
import { TableInfo, QueryResult, ViewMode } from './types';

interface SavedQuery {
  name: string;
  sql: string;
}

function App() {
  const [dbReady, setDbReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [tables, setTables] = useState<TableInfo[]>([]);
  
  // Navigation State
  const [currentView, setCurrentView] = useState<ViewMode>('dashboard');
  
  // Data State
  const [tableData, setTableData] = useState<QueryResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedTableForExplorer, setSelectedTableForExplorer] = useState<string | null>(null);

  // SQL Editor State
  const [customQuery, setCustomQuery] = useState('');
  const [savedQueries, setSavedQueries] = useState<SavedQuery[]>([]);

  // Load saved queries on mount
  useEffect(() => {
    const saved = localStorage.getItem('sqlite_explorer_queries');
    if (saved) {
      try {
        setSavedQueries(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved queries");
      }
    }
  }, []);

  // Handle file upload
  const handleFileLoaded = async (buffer: ArrayBuffer, name: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await initDatabase(buffer);
      const tableList = getTables();
      setTables(tableList);
      setFileName(name);
      setDbReady(true);
      setCurrentView('dashboard');
    } catch (err: any) {
      console.error(err);
      setError("Falha ao carregar o banco de dados. Por favor, certifique-se de que é um arquivo SQLite válido.");
    } finally {
      setIsLoading(false);
    }
  };

  // Switch Views Logic
  const handleNavigate = (view: ViewMode, tableName?: string) => {
    setError(null);
    setCurrentView(view);
    
    if (view === 'explorer') {
      const targetTable = tableName || selectedTableForExplorer || (tables.length > 0 ? tables[0].name : null);
      if (targetTable) {
        setSelectedTableForExplorer(targetTable);
        fetchTableData(targetTable);
      }
    }
  };

  // Helper for Explorer
  const fetchTableData = (tableName: string) => {
    try {
      const data = getTableData(tableName);
      setTableData(data);
    } catch (err: any) {
      setError(err.message);
      setTableData(null);
    }
  }

  // Handle SQL Execution (from Editor or Builder)
  const handleExecuteQuery = (sql: string) => {
    setCustomQuery(sql); 
    setError(null);
    setCurrentView('sql');

    try {
      const result = executeQuery(sql);
      setTableData(result);
    } catch (err: any) {
      setError(err.message);
      setTableData(null);
    }
  };

  const handleSaveQuery = (name: string, sql: string) => {
    const newQueries = [...savedQueries, { name, sql }];
    setSavedQueries(newQueries);
    localStorage.setItem('sqlite_explorer_queries', JSON.stringify(newQueries));
  };

  const handleReset = () => {
    closeDatabase();
    setDbReady(false);
    setFileName(null);
    setTables([]);
    setTableData(null);
    setCurrentView('dashboard');
    setCustomQuery('');
    setError(null);
  };

  return (
    <div className="flex h-full w-full bg-slate-100 overflow-hidden font-sans">
      {!dbReady ? (
        <div className="w-full h-full relative">
           <FileUpload onFileLoaded={handleFileLoaded} isLoading={isLoading} />
           {error && (
             <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-xl shadow-xl z-50 flex items-center gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                <div>
                  <strong className="font-bold">Erro: </strong>
                  <span className="block sm:inline">{error}</span>
                </div>
             </div>
           )}
        </div>
      ) : (
        <>
          <Sidebar 
            currentView={currentView}
            onChangeView={handleNavigate}
            fileName={fileName || 'Banco de Dados'}
            onReset={handleReset}
            tables={tables}
          />
          
          <main className="flex-1 flex flex-col min-w-0 bg-slate-100 relative overflow-hidden">
             {/* Dynamic Content Area */}
             
             {currentView === 'dashboard' && (
               <Dashboard fileName={fileName || ''} tables={tables} onNavigate={handleNavigate} />
             )}

             {currentView === 'builder' && (
                <QueryBuilder tables={tables} onExecute={handleExecuteQuery} />
             )}

             {currentView === 'explorer' && (
                <TableExplorer 
                  tables={tables}
                  selectedTable={selectedTableForExplorer}
                  onSelectTable={(name) => handleNavigate('explorer', name)}
                  data={tableData}
                  error={error}
                />
             )}

             {currentView === 'sql' && (
                <div className="flex flex-col h-full">
                  <SqlEditor 
                    onExecute={handleExecuteQuery} 
                    initialValue={customQuery}
                    error={error} 
                    tables={tables}
                    lastResult={tableData}
                    onSaveQuery={handleSaveQuery}
                  />
                  <div className="flex-1 overflow-hidden bg-slate-50 border-t border-slate-200">
                    <DataGrid 
                      data={tableData} 
                      tableName="Resultados da Consulta"
                      error={null} // Editor shows error internally
                    />
                  </div>
                </div>
             )}
          </main>
        </>
      )}
    </div>
  );
}

export default App;