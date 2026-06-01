import React, { useState } from 'react';

export default function ChatAsistente({ empresa, socios }) {
  const [mensaje, setMensaje] = useState('');
  const [historial, setHistorial] = useState([
    { role: 'assistant', content: '¡Hola! Soy tu asesor legal virtual basado en IA. ¿Tienes alguna duda sobre la constitución o gestión de tu empresa?' }
  ]);
  const [loading, setLoading] = useState(false);

  const enviarMensaje = async () => {
    if (!mensaje.trim()) return;
    
    const newHistorial = [...historial, { role: 'user', content: mensaje }];
    setHistorial(newHistorial);
    setMensaje('');
    setLoading(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mensaje,
          empresa,
          socios,
          historial: newHistorial.slice(0, -1)
        })
      });
      const data = await res.json();
      if (data.respuesta) {
        setHistorial([...newHistorial, { role: 'assistant', content: data.respuesta }]);
      } else if (data.error) {
        setHistorial([...newHistorial, { role: 'assistant', content: `Error del servidor: ${data.error}` }]);
      }
    } catch (err) {
      console.error(err);
      setHistorial([...newHistorial, { role: 'assistant', content: 'Lo siento, ha ocurrido un error de conexión.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-6 flex flex-col h-[600px]">
      <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center">
        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-2">IA</span>
        Asistente Legal
      </h2>
      
      <div className="flex-1 overflow-y-auto mb-4 border rounded p-4 bg-gray-50 flex flex-col">
        {historial.map((msg, i) => (
          <div key={i} className={`mb-4 flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-lg p-3 ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start mb-4">
            <div className="bg-gray-200 text-gray-800 rounded-lg p-3 rounded-bl-none text-sm">
              Analizando normativa...
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <input 
          type="text" 
          value={mensaje} 
          onChange={e => setMensaje(e.target.value)} 
          onKeyPress={e => e.key === 'Enter' && enviarMensaje()}
          className="flex-1 rounded-md border-gray-300 shadow-sm p-2 border focus:border-blue-500 focus:ring-blue-500" 
          placeholder="Ej. ¿Qué impuestos pago como S.A.C.?"
        />
        <button 
          onClick={enviarMensaje} 
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow transition-colors disabled:bg-blue-300"
        >
          Enviar
        </button>
      </div>
    </div>
  );
}
