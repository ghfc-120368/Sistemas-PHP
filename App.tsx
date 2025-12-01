import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { Sidebar } from './components/Sidebar';
import { DataGrid } from './components/DataGrid';
import { SqlEditor } from './components/SqlEditor';
import { initDatabase, getTables, getTableData, closeDatabase, executeQuery } from './services/dbService';
import { TableInfo, QueryResult } from './types';

type ViewMode = 'table' | 'sql';

function App() {
  const [dbReady, setDbReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [tables, setTables] = useState<TableInfo[]>([]);
  
  // Navigation State
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  
  // Data State
  const [tableData, setTableData] = useState<QueryResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // SQL Editor State
  const [customQuery, setCustomQuery] = useState('');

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
      
      // Select first table by default if available
      if (tableList.length > 0) {
        handleSelectTable(tableList[0].name);
      } else {
        handleSelectSqlMode();
      }
    } catch (err: any) {
      console.error(err);
      setError("Failed to load database. Please ensure it is a valid SQLite file.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle table selection
  const handleSelectTable = (tableName: string) => {
    setViewMode('table');
    setSelectedTable(tableName);
    setError(null);
    try {
      const data = getTableData(tableName);
      setTableData(data);
    } catch (err: any) {
      setError(err.message);
      setTableData(null);
    }
  };

  // Handle SQL Mode selection
  const handleSelectSqlMode = () => {
    setViewMode('sql');
    setError(null);
    // If we have data from a previous manual query, keep it, otherwise maybe clear or keep last
    // If we are switching from a table, maybe pre-fill the query?
    if (selectedTable && !customQuery) {
        setCustomQuery(`SELECT * FROM "${selectedTable}" LIMIT 100`);
    } else if (!customQuery) {
        setCustomQuery('SELECT * FROM sqlite_master');
    }
  };

  const handleExecuteQuery = (sql: string) => {
    setCustomQuery(sql); // Update state to preserve what user typed
    setError(null);
    try {
      const result = executeQuery(sql);
      setTableData(result);
    } catch (err: any) {
      setError(err.message);
      setTableData(null);
    }
  };

  // Reset/Close DB
  const handleReset = () => {
    closeDatabase();
    setDbReady(false);
    setFileName(null);
    setTables([]);
    setSelectedTable(null);
    setTableData(null);
    setViewMode('table');
    setCustomQuery('');
    setError(null);
  };

  return (
    <div className="flex h-full w-full bg-slate-100 overflow-hidden">
      {!dbReady ? (
        <div className="w-full h-full">
           <FileUpload onFileLoaded={handleFileLoaded} isLoading={isLoading} />
           {error && (
             <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded shadow-lg z-50">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
             </div>
           )}
        </div>
      ) : (
        <>
          <Sidebar 
            tables={tables} 
            selectedTable={selectedTable} 
            onSelectTable={handleSelectTable} 
            onSelectQueryMode={handleSelectSqlMode}
            isQueryMode={viewMode === 'sql'}
            fileName={fileName || 'Database'}
            onReset={handleReset}
          />
          
          <main className="flex-1 flex flex-col min-w-0 relative">
             {viewMode === 'sql' && (
                <SqlEditor 
                  onExecute={handleExecuteQuery} 
                  initialValue={customQuery}
                  error={error} 
                />
             )}

             <div className="flex-1 overflow-hidden flex flex-col">
               {tableData || error ? (
                 <DataGrid 
                   data={tableData} 
                   tableName={viewMode === 'table' ? (selectedTable || 'Table') : 'Query Result'} 
                   error={viewMode === 'table' ? error : null} // SqlEditor handles its own error display
                 />
               ) : (
                 <div className="flex-1 flex items-center justify-center text-slate-400 bg-slate-50/50">
                   {viewMode === 'sql' 
                     ? 'Execute a query to see results' 
                     : 'Select a table to view data'}
                 </div>
               )}
             </div>
          </main>
        </>
      )}
    </div>
  );
}

export default App;