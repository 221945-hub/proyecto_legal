import React from 'react';
import { generarMinutaPDF, generarActaJunta, generarChecklist } from '../lib/generadorDocumentos';

export default function DocumentosPanel({ empresa, socios, recomendacion }) {
  if (!recomendacion) return null;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Generación de Documentos</h2>
      <p className="text-sm text-gray-600 mb-4">Descarga los documentos necesarios para la constitución en SUNARP.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button 
          onClick={() => generarMinutaPDF({ empresa, socios, tipoRecomendado: recomendacion.tipo })}
          className="bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 px-4 py-3 rounded text-center transition-colors font-medium flex flex-col items-center justify-center gap-2"
        >
          📄 Minuta (PDF)
        </button>
        <button 
          onClick={() => generarActaJunta({ empresa, socios, tipoRecomendado: recomendacion.tipo })}
          className="bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 px-4 py-3 rounded text-center transition-colors font-medium flex flex-col items-center justify-center gap-2"
        >
          📝 Acta de Junta (TXT)
        </button>
        <button 
          onClick={() => generarChecklist()}
          className="bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 px-4 py-3 rounded text-center transition-colors font-medium flex flex-col items-center justify-center gap-2"
        >
          ✅ Checklist SUNARP (PDF)
        </button>
      </div>
    </div>
  );
}
