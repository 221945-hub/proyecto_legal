import React, { useState } from 'react';

export default function EmpresaForm({ empresa, setEmpresa, socios, setSocios, onAnalizar }) {
  const [nuevoSocio, setNuevoSocio] = useState({ nombre: '', pct: '' });

  const handleEmpresaChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEmpresa(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const addSocio = () => {
    if (nuevoSocio.nombre && nuevoSocio.pct) {
      setSocios([...socios, { ...nuevoSocio, pct: parseFloat(nuevoSocio.pct) }]);
      setNuevoSocio({ nombre: '', pct: '' });
    }
  };

  const removeSocio = (idx) => {
    setSocios(socios.filter((_, i) => i !== idx));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Datos de la Empresa</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Razón Social</label>
          <input type="text" name="razonSocial" value={empresa.razonSocial} onChange={handleEmpresaChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:border-blue-500 focus:ring-blue-500" placeholder="Ej. Mi Empresa S.A.C." />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Capital Social (S/)</label>
          <input type="number" name="capital" value={empresa.capital} onChange={handleEmpresaChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:border-blue-500 focus:ring-blue-500" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Objeto Social (Actividad)</label>
          <input type="text" name="objetoSocial" value={empresa.objetoSocial} onChange={handleEmpresaChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:border-blue-500 focus:ring-blue-500" placeholder="Ej. Venta de tecnología" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">¿Busca Inversión VC?</label>
          <select name="buscarInversion" value={empresa.buscarInversion} onChange={handleEmpresaChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:border-blue-500 focus:ring-blue-500">
            <option value="no">No</option>
            <option value="vc">Sí (Venture Capital)</option>
          </select>
        </div>
        <div className="flex items-center mt-6">
          <input type="checkbox" name="bienesNoDinerarios" checked={empresa.bienesNoDinerarios} onChange={handleEmpresaChange} className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
          <label className="ml-2 block text-sm text-gray-900">Aporta Bienes No Dinerarios</label>
        </div>
      </div>

      <h3 className="text-xl font-bold mb-3 text-gray-800">Socios</h3>
      <div className="mb-4">
        {socios.map((s, i) => (
          <div key={i} className="flex justify-between items-center bg-gray-50 p-2 rounded mb-2 border">
            <span>{s.nombre} — {s.pct}%</span>
            <button onClick={() => removeSocio(i)} className="text-red-500 hover:text-red-700 text-sm font-medium">Eliminar</button>
          </div>
        ))}
      </div>
      
      <div className="flex gap-2 mb-6">
        <input type="text" placeholder="Nombre del socio" value={nuevoSocio.nombre} onChange={e => setNuevoSocio({...nuevoSocio, nombre: e.target.value})} className="flex-1 rounded-md border-gray-300 shadow-sm p-2 border" />
        <input type="number" placeholder="%" value={nuevoSocio.pct} onChange={e => setNuevoSocio({...nuevoSocio, pct: e.target.value})} className="w-24 rounded-md border-gray-300 shadow-sm p-2 border" />
        <button onClick={addSocio} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow transition-colors">Agregar</button>
      </div>

      <button onClick={onAnalizar} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded shadow-lg transition-colors text-lg">Analizar Estructura Legal</button>
    </div>
  );
}
