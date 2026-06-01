import { useState } from 'react';
import { calcularRecomendacion } from '../lib/calcularRecomendacion';
import { validarLegal } from '../lib/validarLegal';

export function useEmpresa() {
  const [empresa, setEmpresa] = useState({
    razonSocial: '',
    objetoSocial: '',
    capital: 1000,
    buscarInversion: 'no',
    bienesNoDinerarios: false
  });
  
  const [socios, setSocios] = useState([]);
  
  const [recomendacion, setRecomendacion] = useState(null);
  const [alertas, setAlertas] = useState([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const analizarEmpresa = async () => {
    const rec = calcularRecomendacion({
      socios,
      capital: empresa.capital,
      buscarInversion: empresa.buscarInversion,
      objetoSocial: empresa.objetoSocial
    });
    setRecomendacion(rec);

    const nuevasAlertas = validarLegal({
      socios,
      capital: empresa.capital,
      bienesNoDinerarios: empresa.bienesNoDinerarios,
      tipo: rec.tipo
    });
    setAlertas(nuevasAlertas);

    // Guardar en la base de datos si tiene razón social
    if (empresa.razonSocial) {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
        await fetch(`${apiUrl}/api/empresa`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...empresa,
            socios,
            tipoSocietario: rec.tipo
          })
        });
        // Incrementar el trigger para recargar la lista de empresas
        setRefreshTrigger(prev => prev + 1);
      } catch (err) {
        console.error('Error al guardar empresa en DB:', err);
      }
    }
  };

  const cargarEmpresaGuardada = (empGuardada) => {
    setEmpresa({
      razonSocial: empGuardada.razonSocial,
      objetoSocial: empGuardada.objetoSocial,
      capital: empGuardada.capital,
      buscarInversion: empGuardada.buscarInversion,
      bienesNoDinerarios: empGuardada.bienesNoDin
    });
    setSocios(empGuardada.socios.map(s => ({ nombre: s.nombre, pct: s.pct })));
    setRecomendacion(null);
    setAlertas([]);
  };

  return {
    empresa,
    setEmpresa,
    socios,
    setSocios,
    recomendacion,
    alertas,
    analizarEmpresa,
    refreshTrigger,
    cargarEmpresaGuardada
  };
}
