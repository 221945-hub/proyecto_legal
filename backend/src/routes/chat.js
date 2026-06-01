const express = require('express');
const router = express.Router();
const OpenAI = require('openai');

const openai = new OpenAI({ 
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1'
});

/**
 * POST /api/chat
 */
router.post('/', async (req, res) => {
  const { mensaje, empresa, socios, historial = [] } = req.body;

  if (!mensaje) return res.status(400).json({ error: 'Mensaje requerido' });

  const systemPrompt = `
Eres un asesor legal virtual especializado en derecho societario peruano.
Tu base normativa principal es la Ley General de Sociedades (Ley N° 26887) y sus modificatorias.

Empresa en análisis:
- Razón social: ${empresa?.razonSocial || 'No especificada'}
- Objeto social: ${empresa?.objetoSocial || 'No especificado'}
- Capital social: S/ ${empresa?.capital?.toLocaleString('es-PE') || '0'}
- Socios: ${socios?.map(s => `${s.nombre} (${s.pct}%)`).join(', ') || 'No especificados'}

Instrucciones:
- Responde siempre en español, de forma clara y concisa.
- Cita artículos de la LGS u otras normas peruanas cuando sea relevante.
- Para trámites SUNARP, incluye el costo y plazo estimado.
- No inventes normas. Si no sabes, indícalo.
- Máximo 300 palabras por respuesta.
  `.trim();

  const messages = [
    ...historial.slice(-10),
    { role: 'user', content: mensaje },
  ];

  try {
    const completion = await openai.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      max_tokens: 500,
      temperature: 0.3,
    });

    const respuesta = completion.choices[0].message.content;
    res.json({ respuesta, tokens: completion.usage });
  } catch (err) {
    console.error('Groq error:', err.message);
    res.status(500).json({ error: 'Error al consultar la IA (Groq)' });
  }
});

module.exports = router;
