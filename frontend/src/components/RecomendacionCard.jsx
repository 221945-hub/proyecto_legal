import React from 'react';

export default function RecomendacionCard({ recomendacion, alertas }) {
  if (!recomendacion) return null;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6 border-l-4 border-green-500">
      <h2 className="text-2xl font-bold mb-2 text-gray-800">Recomendación Societaria</h2>
      <div className="mb-4">
        <span className="inline-block bg-green-100 text-green-800 text-lg font-bold px-3 py-1 rounded-full mb-2">
          {recomendacion.tipo}
        </span>
        <p className="text-gray-700">{recomendacion.razon}</p>
        <p className="text-sm text-gray-500 mt-1">Base legal: {recomendacion.articulo}</p>
      </div>

      {alertas.length > 0 && (
        <div className="mt-4 border-t pt-4">
          <h3 className="font-bold text-gray-800 mb-2">Alertas Legales</h3>
          <ul className="space-y-2">
            {alertas.map((alerta, i) => (
              <li key={i} className={`p-3 rounded text-sm ${alerta.nivel === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-yellow-50 text-yellow-800 border border-yellow-200'}`}>
                <strong>{alerta.nivel === 'error' ? 'Error: ' : 'Advertencia: '}</strong>{alerta.msg}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
