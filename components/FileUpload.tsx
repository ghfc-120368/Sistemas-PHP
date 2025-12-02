import React, { useCallback, useState } from 'react';

interface FileUploadProps {
  onFileLoaded: (buffer: ArrayBuffer, fileName: string) => void;
  isLoading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileLoaded, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        onFileLoaded(e.target.result as ArrayBuffer, file.name);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full p-8 bg-slate-50">
      <div 
        className={`
          relative w-full max-w-xl p-12 flex flex-col items-center justify-center
          border-2 border-dashed rounded-xl transition-all duration-300
          ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white shadow-sm'}
          ${isLoading ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="mb-4 p-4 bg-indigo-100 rounded-full text-indigo-600">
           {/* Upload Icon */}
           <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        </div>
        
        <h2 className="text-xl font-semibold text-slate-800 mb-2">
          {isLoading ? 'Processando Banco de Dados...' : 'Selecione o Arquivo SQLite'}
        </h2>
        
        <p className="text-slate-500 text-center mb-6">
          Arraste e solte seu arquivo .sqlite, .db ou .sqlite3 aqui, <br/> ou clique para procurar.
        </p>

        <input 
          id="file-upload" 
          type="file" 
          className="hidden" 
          accept=".sqlite,.db,.sqlite3,.db3"
          onChange={handleChange}
        />
        
        <label 
          htmlFor="file-upload"
          className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg cursor-pointer transition-colors"
        >
          Procurar Arquivos
        </label>
        
        <p className="mt-8 text-xs text-slate-400 text-center">
          Os arquivos são processados localmente no seu navegador.<br/>Nenhum dado é enviado para servidores externos.
        </p>
      </div>
    </div>
  );
};