/**
 * Simulador de escenarios societarios
 */

/**
 * tipo = 'dilucion' | 'venta'
 */
export function simularEscenario(tipo, datos) {
  if (tipo === 'dilucion') {
    return calcularDilucion(datos);
  }
  if (tipo === 'venta') {
    return generarCartaPreferente(datos);
  }
  throw new Error(`Tipo de escenario desconocido: ${tipo}`);
}

function calcularDilucion({ socios, capitalActual, inversionNueva, nombreInversor }) {
  const capitalTotal = capitalActual + inversionNueva;
  const pctInversor = (inversionNueva / capitalTotal) * 100;
  const factorDilucion = 1 - pctInversor / 100;

  const nuevoReparto = socios.map(s => ({
    nombre: s.nombre,
    pctAnterior: s.pct,
    pctNuevo: parseFloat((s.pct * factorDilucion).toFixed(2)),
  }));

  nuevoReparto.push({
    nombre: nombreInversor,
    pctAnterior: 0,
    pctNuevo: parseFloat(pctInversor.toFixed(2)),
  });

  return {
    tipo: 'dilucion',
    capitalAnterior: capitalActual,
    capitalNuevo: capitalTotal,
    pctInversor: parseFloat(pctInversor.toFixed(2)),
    reparto: nuevoReparto,
    baseLegal: 'Art. 201–216 LGS — Modificación del capital social y aumento por nuevos aportes.',
  };
}

function generarCartaPreferente({ empresa, socios, socioVendedor, pctTransferir }) {
  const socio = socios.find(s => s.nombre === socioVendedor);
  if (!socio) throw new Error('Socio no encontrado');

  const valorParticipacion = (empresa.capital / 100) * pctTransferir;
  const fecha = new Date().toLocaleDateString('es-PE', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const carta = `
CARTA DE OFERTA PREFERENTE
Lima, ${fecha}

Estimados socios de ${empresa.razonSocial}:

Por la presente comunicación, ${socioVendedor} notifica su intención de transferir 
el ${pctTransferir}% de su participación social, valorizada en S/ ${valorParticipacion.toLocaleString('es-PE')},
a un precio de S/ ${(valorParticipacion).toLocaleString('es-PE')}.

DERECHO DE ADQUISICIÓN PREFERENTE
Conforme al Art. 237 de la Ley General de Sociedades y al estatuto de ${empresa.razonSocial},
los demás socios tienen derecho preferente a adquirir la participación en proporción a sus 
actuales cuotas, en iguales condiciones.

Plazo para ejercer el derecho: 30 días calendario desde la recepción de la presente.
De no ejercerse, la participación podrá transferirse a terceros en idénticas condiciones.

Socios con derecho preferente:
${socios
  .filter(s => s.nombre !== socioVendedor)
  .map(s => `- ${s.nombre}: puede adquirir ${((s.pct / (100 - socio.pct)) * pctTransferir).toFixed(2)}% proporcional`)
  .join('\n')}

Base legal: Art. 237, Ley N° 26887 (LGS).

Atentamente,
${socioVendedor}
  `.trim();

  return {
    tipo: 'venta',
    carta,
    socioVendedor,
    pctTransferir,
    valorParticipacion,
    baseLegal: 'Art. 237 LGS — Derecho de adquisición preferente.',
  };
}
