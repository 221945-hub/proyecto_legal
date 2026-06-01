const express = require('express');
const router = express.Router();

/**
 * POST /api/simulacion/dilucion
 */
router.post('/dilucion', (req, res) => {
  const { socios, capitalActual, inversionNueva, nombreInversor } = req.body;

  const capitalTotal = capitalActual + inversionNueva;
  const pctInversor = (inversionNueva / capitalTotal) * 100;
  const factorDilucion = 1 - pctInversor / 100;

  const reparto = socios.map(s => ({
    nombre: s.nombre,
    pctAnterior: s.pct,
    pctNuevo: parseFloat((s.pct * factorDilucion).toFixed(2)),
  }));

  reparto.push({
    nombre: nombreInversor,
    pctAnterior: 0,
    pctNuevo: parseFloat(pctInversor.toFixed(2)),
  });

  res.json({
    capitalAnterior: capitalActual,
    capitalNuevo: capitalTotal,
    pctInversor: parseFloat(pctInversor.toFixed(2)),
    reparto,
    baseLegal: 'Art. 201–216 LGS',
    requiereAdenda: true,
  });
});

/**
 * POST /api/simulacion/venta
 */
router.post('/venta', (req, res) => {
  const { empresa, socios, socioVendedor, pctTransferir } = req.body;
  const socio = socios.find(s => s.nombre === socioVendedor);

  if (!socio) return res.status(404).json({ error: 'Socio no encontrado' });

  const valorParticipacion = (empresa.capital / 100) * pctTransferir;
  const fecha = new Date().toLocaleDateString('es-PE', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const carta = generarCartaPreferente({ empresa, socios, socio, pctTransferir, valorParticipacion, fecha });

  res.json({
    carta,
    valorParticipacion,
    baseLegal: 'Art. 237 LGS — Derecho de adquisición preferente. Plazo: 30 días.',
  });
});

function generarCartaPreferente({ empresa, socios, socio, pctTransferir, valorParticipacion, fecha }) {
  return `
CARTA DE OFERTA PREFERENTE
Lima, ${fecha}

Estimados socios de ${empresa.razonSocial}:

${socio.nombre} notifica su intención de transferir el ${pctTransferir}% de su participación,
valorizada en S/ ${valorParticipacion.toLocaleString('es-PE')}.

Los socios tienen derecho de adquisición preferente (Art. 237 LGS) para adquirir
dicha participación en proporción a sus cuotas actuales, dentro de 30 días calendario.

Atentamente,
${socio.nombre}
  `.trim();
}

module.exports = router;
