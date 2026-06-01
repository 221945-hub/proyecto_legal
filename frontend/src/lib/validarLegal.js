/**
 * Retorna array de alertas legales según los datos de la empresa
 * Tipos: 'error' | 'warning' | 'info'
 */
export function validarLegal({ socios, capital, bienesNoDinerarios, tipo }) {
  const alertas = [];
  const totalPct = socios.reduce((acc, s) => acc + s.pct, 0);

  // Límite de socios en S.A.C. y S.R.L.
  if ((tipo === 'S.A.C.' || tipo === 'S.R.L.') && socios.length > 20) {
    alertas.push({
      nivel: 'error',
      msg: `${tipo} no puede superar 20 socios (Art. 234 LGS). Convierte a S.A. o reduce socios.`,
    });
  }

  // Sumatoria de participaciones
  if (Math.abs(totalPct - 100) > 0.01 && socios.length > 0) {
    alertas.push({
      nivel: 'warning',
      msg: `Las participaciones suman ${totalPct.toFixed(2)}%. Deben totalizar exactamente 100%.`,
    });
  }

  // Bienes no dinerarios sin valorización
  if (bienesNoDinerarios) {
    alertas.push({
      nivel: 'warning',
      msg: 'Bienes no dinerarios: requieren valorización por perito inscrito en el Registro de Peritos de SUNARP antes de la constitución (Art. 26 LGS).',
    });
  }

  // Capital mínimo recomendado
  if (capital < 1000) {
    alertas.push({
      nivel: 'warning',
      msg: 'Capital menor a S/ 1,000 puede dificultar la apertura de cuentas bancarias empresariales y contratación con el Estado.',
    });
  }

  // Socio único en tipo societario colectivo
  if (socios.length === 1 && tipo !== 'E.I.R.L.') {
    alertas.push({
      nivel: 'error',
      msg: 'Se requieren mínimo 2 socios para una S.A.C., S.R.L. o S.A. (Art. 4 LGS).',
    });
  }

  return alertas;
}
