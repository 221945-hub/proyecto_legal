import React, { useState } from 'react';

export default function SimuladorPanel({ empresa, socios }) {
  const [inversion, setInversion] = useState('');
  const [inversor, setInversor] = useState('');
  const [resultado, setResultado] = useState(null);

  const simular = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiUrl}/api/simulacion/dilucion`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          socios,
          capitalActual: parseFloat(empresa.capital) || 0,
          inversionNueva: parseFloat(inversion) || 0,
          nombreInversor: inversor || 'Nuevo Inversor'
        })
      });
      const data = await res.json();
      setResultado(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Simulador de Dilución</h2>
      <div className="flex gap-4 mb-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">Nueva Inversión (S/)</label>
          <input type="number" value={inversion} onChange={e => setInversion(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:border-blue-500 focus:ring-blue-500" />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">Nombre Inversor</label>
          <input type="text" value={inversor} onChange={e => setInversor(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:border-blue-500 focus:ring-blue-500" />
        </div>
      </div>
      <button onClick={simular} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded shadow transition-colors mb-4">Simular Escenario</button>

      {resultado && (
        <div className="bg-gray-50 p-4 rounded border">
          <h3 className="font-bold mb-2 text-gray-800">Resultados de la Dilución</h3>
          <p className="text-sm mb-1">Capital Total: S/ {resultado.capitalNuevo.toLocaleString()}</p>
          <p className="text-sm mb-3 text-gray-500">Base Legal: {resultado.baseLegal}</p>
          
          <table className="w-full text-sm text-left text-gray-500 border-collapse">
            <thead className="text-xs text-gray-700 uppercase bg-gray-200">
              <tr>
                <th className="px-4 py-2 border">Socio</th>
                <th className="px-4 py-2 border">% Anterior</th>
                <th className="px-4 py-2 border">% Nuevo</th>
              </tr>
            </thead>
            <tbody>
              {resultado.reparto.map((r, i) => (
                <tr key={i} className="bg-white border">
                  <td className="px-4 py-2 font-medium text-gray-900 border">{r.nombre}</td>
                  <td className="px-4 py-2 border">{r.pctAnterior}%</td>
                  <td className="px-4 py-2 font-bold text-purple-600 border">{r.pctNuevo}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
