export interface TableInfo {
  name: string;
  rowCount?: number;
}

export interface ColumnInfo {
  name: string;
  type: string;
}

export interface QueryResult {
  columns: string[];
  values: any[][];
}

export interface DbState {
  ready: boolean;
  instance: any | null; // sql.js Database instance
  tables: TableInfo[];
  fileName: string | null;
  error: string | null;
}

export type ViewMode = 'dashboard' | 'explorer' | 'builder' | 'sql';

// Minimal type definition for sql.js global
declare global {
  interface Window {
    initSqlJs: (config: any) => Promise<any>;
  }
}