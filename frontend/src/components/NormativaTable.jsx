import React from 'react';

export default function NormativaTable() {
  const normativas = [
    { norma: 'Ley General de Sociedades', articulo: 'Ley N° 26887', desc: 'Regula S.A., S.A.C., S.R.L. y reglas generales' },
    { norma: 'Empresa Individual de Resp. Limitada', articulo: 'D.L. 21621', desc: 'Regula las E.I.R.L. (un solo titular)' },
    { norma: 'Ley del Notariado', articulo: 'D.L. 1049', desc: 'Formalidades para escritura pública' },
    { norma: 'Ley de Firmas y Certificados Digitales', articulo: 'Ley 27269', desc: 'Validez legal de firmas electrónicas' },
    { norma: 'Ley Antilavado', articulo: 'Ley 27693', desc: 'Identificación de beneficiario final' },
  ];

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Matriz Normativa</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500 border-collapse">
          <thead className="text-xs text-gray-700 uppercase bg-gray-100">
            <tr>
              <th className="px-4 py-3 border">Norma</th>
              <th className="px-4 py-3 border">Base Legal</th>
              <th className="px-4 py-3 border">Descripción</th>
            </tr>
          </thead>
          <tbody>
            {normativas.map((n, i) => (
              <tr key={i} className="bg-white border hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900 border">{n.norma}</td>
                <td className="px-4 py-3 border">{n.articulo}</td>
                <td className="px-4 py-3 border">{n.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
