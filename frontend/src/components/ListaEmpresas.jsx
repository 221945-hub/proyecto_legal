import React, { useEffect, useState } from 'react';

export default function ListaEmpresas({ refreshTrigger, onCargarEmpresa }) {
  const [empresas, setEmpresas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
    fetch(`${apiUrl}/api/empresa`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setEmpresas(data);
        } else {
          console.error("Respuesta inesperada del servidor:", data);
          setEmpresas([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [refreshTrigger]);

  const eliminarEmpresa = async (id) => {
    if (!window.confirm("¿Estás seguro de que deseas eliminar este caso del historial?")) return;
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
    try {
      await fetch(`${apiUrl}/api/empresa/${id}`, { method: 'DELETE' });
      setEmpresas(empresas.filter(emp => emp.id !== id));
    } catch (err) {
      console.error("Error al eliminar", err);
    }
  };

  if (loading) return <div className="text-gray-500 mb-6">Cargando historial...</div>;
  if (empresas.length === 0) return null;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6 border-l-4 border-blue-500">
      <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center">
        <span className="mr-2">📂</span> Historial de Empresas
      </h2>
      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
        {empresas.map(emp => (
          <div key={emp.id} className="border p-4 rounded bg-gray-50 flex justify-between items-center hover:bg-gray-100 transition-colors">
            <div>
              <h3 className="font-bold text-lg text-blue-800">{emp.razonSocial || 'Sin Razón Social'}</h3>
              <p className="text-sm text-gray-600">
                Capital: S/ {emp.capital?.toLocaleString()} | Tipo: <span className="font-semibold">{emp.tipoSocietario}</span>
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {emp.socios?.length || 0} socio(s) registrados
              </p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => eliminarEmpresa(emp.id)}
                className="bg-red-100 text-red-700 hover:bg-red-600 hover:text-white px-3 py-2 rounded transition-colors text-sm font-bold shadow-sm"
                title="Eliminar del historial"
              >
                Eliminar
              </button>
              <button 
                onClick={() => onCargarEmpresa(emp)}
                className="bg-blue-100 text-blue-700 hover:bg-blue-600 hover:text-white px-4 py-2 rounded transition-colors text-sm font-bold shadow-sm"
              >
                Cargar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
