import React from 'react';
import { useEmpresa } from './hooks/useEmpresa';
import EmpresaForm from './components/EmpresaForm';
import RecomendacionCard from './components/RecomendacionCard';
import SimuladorPanel from './components/SimuladorPanel';
import DocumentosPanel from './components/DocumentosPanel';
import NormativaTable from './components/NormativaTable';
import ChatAsistente from './components/ChatAsistente';
import ListaEmpresas from './components/ListaEmpresas';

function App() {
  const { 
    empresa, setEmpresa, socios, setSocios, 
    recomendacion, alertas, analizarEmpresa, 
    refreshTrigger, cargarEmpresaGuardada 
  } = useEmpresa();

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 font-sans text-gray-900">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-blue-900 tracking-tight">
            Asesor Legal Virtual <span className="text-blue-600">MVP</span>
          </h1>
          <p className="text-lg text-gray-600 mt-3 font-medium">
            Gestión Tecnológica · Arquitectura Societaria · Cumplimiento Normativo Peruano
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <EmpresaForm 
              empresa={empresa} 
              setEmpresa={setEmpresa} 
              socios={socios} 
              setSocios={setSocios} 
              onAnalizar={analizarEmpresa} 
            />
            
            <RecomendacionCard recomendacion={recomendacion} alertas={alertas} />
            
            {recomendacion && (
              <DocumentosPanel empresa={empresa} socios={socios} recomendacion={recomendacion} />
            )}

            <SimuladorPanel empresa={empresa} socios={socios} />
            
            <ListaEmpresas 
              refreshTrigger={refreshTrigger} 
              onCargarEmpresa={cargarEmpresaGuardada} 
            />

            <NormativaTable />
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <ChatAsistente empresa={empresa} socios={socios} />
            </div>
          </div>
        </div>
        
        <footer className="mt-12 text-center text-sm text-gray-500 pb-8 border-t pt-8">
          <p>MVP desarrollado para el curso de Gestión Tecnológica — Arquitectura de Procesos y Cumplimiento Normativo.</p>
          <p className="mt-1">Base normativa: Ley N° 26887 (LGS), DL 1049, Ley 27269, Ley 27693.</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
