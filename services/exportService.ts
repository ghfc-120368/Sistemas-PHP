import { QueryResult } from '../types';

const getBrazilTimestamp = () => {
  const now = new Date();
  // Format date parts in America/Sao_Paulo
  const formatter = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  
  const parts = formatter.formatToParts(now);
  const getPart = (type: string) => parts.find(p => p.type === type)?.value || '00';

  // Format: YYYY-MM-DD_HH-MM-SS
  return `${getPart('year')}-${getPart('month')}-${getPart('day')}_${getPart('hour')}-${getPart('minute')}-${getPart('second')}`;
};

export const downloadCSV = (data: QueryResult, filenameBase: string) => {
  const timestamp = getBrazilTimestamp();
  const filename = `${filenameBase}_${timestamp}.csv`;

  const headers = data.columns.join(',');
  const rows = data.values.map(row => 
    row.map(cell => {
      if (cell === null) return '';
      const cellStr = String(cell);
      // Escape quotes and wrap in quotes if contains comma
      if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
        return `"${cellStr.replace(/"/g, '""')}"`;
      }
      return cellStr;
    }).join(',')
  ).join('\n');

  const blob = new Blob([headers + '\n' + rows], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename);
};

export const downloadJSON = (data: QueryResult, filenameBase: string) => {
  const timestamp = getBrazilTimestamp();
  const filename = `${filenameBase}_${timestamp}.json`;

  const jsonArray = data.values.map(row => {
    const obj: Record<string, any> = {};
    data.columns.forEach((col, index) => {
      obj[col] = row[index];
    });
    return obj;
  });

  const blob = new Blob([JSON.stringify(jsonArray, null, 2)], { type: 'application/json' });
  triggerDownload(blob, filename);
};

export const downloadSQL = (data: QueryResult, tableName: string) => {
  const timestamp = getBrazilTimestamp();
  const filename = `${tableName}_export_${timestamp}.sql`;

  const statements = data.values.map(row => {
    const values = row.map(cell => {
      if (cell === null) return 'NULL';
      if (typeof cell === 'number') return cell;
      return `'${String(cell).replace(/'/g, "''")}'`;
    }).join(', ');
    return `INSERT INTO "${tableName}" (${data.columns.map(c => `"${c}"`).join(', ')}) VALUES (${values});`;
  }).join('\n');

  const blob = new Blob([statements], { type: 'text/plain' });
  triggerDownload(blob, filename);
};

const triggerDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};