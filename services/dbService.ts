import { QueryResult, TableInfo, ColumnInfo } from '../types';

let dbInstance: any = null;

export const initDatabase = async (fileBuffer: ArrayBuffer): Promise<any> => {
  if (!window.initSqlJs) {
    throw new Error("SQL.js library not loaded.");
  }

  const SQL = await window.initSqlJs({
    locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
  });

  dbInstance = new SQL.Database(new Uint8Array(fileBuffer));
  return dbInstance;
};

export const getTables = (): TableInfo[] => {
  if (!dbInstance) return [];

  // Query to get all table names
  const query = "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'";
  const result = dbInstance.exec(query);

  if (result.length === 0) return [];

  // Map results to TableInfo
  const tables: TableInfo[] = result[0].values.map((row: any[]) => ({
    name: row[0] as string,
  }));

  // Get row counts for each table (optional, but nice)
  tables.forEach(table => {
    try {
      const countRes = dbInstance.exec(`SELECT count(*) FROM "${table.name}"`);
      if (countRes.length > 0) {
        table.rowCount = countRes[0].values[0][0] as number;
      }
    } catch (e) {
      console.warn(`Could not get count for table ${table.name}`, e);
    }
  });

  return tables;
};

export const getTableSchema = (tableName: string): ColumnInfo[] => {
  if (!dbInstance) return [];
  try {
    const result = dbInstance.exec(`PRAGMA table_info("${tableName}")`);
    if (result.length === 0) return [];
    
    // PRAGMA table_info returns: cid, name, type, notnull, dflt_value, pk
    return result[0].values.map((row: any[]) => ({
      name: row[1] as string,
      type: row[2] as string
    }));
  } catch (e) {
    console.error(`Error getting schema for ${tableName}`, e);
    return [];
  }
};

export const executeQuery = (sql: string): QueryResult | null => {
  if (!dbInstance) return null;

  try {
    const result = dbInstance.exec(sql);
    if (result.length === 0) return null;
    return {
      columns: result[0].columns,
      values: result[0].values,
    };
  } catch (err: any) {
    throw new Error(err.message);
  }
};

export const getTableData = (tableName: string, limit: number = 100, offset: number = 0): QueryResult | null => {
  return executeQuery(`SELECT * FROM "${tableName}" LIMIT ${limit} OFFSET ${offset}`);
};

export const closeDatabase = () => {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
};