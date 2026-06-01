/**
 * Motor de decisiones societarias basado en LGS (Ley 26887)
 * Retorna tipo societario recomendado y razón legal
 */
export function calcularRecomendacion({ socios, capital, buscarInversion, objetoSocial }) {
  const ns = socios.length;

  if (ns === 1) {
    return {
      tipo: 'E.I.R.L.',
      razon: 'Un único titular. La E.I.R.L. (DL 21621) es la única forma unipersonal con responsabilidad limitada en Perú. Patrimonio separado del titular.',
      articulo: 'D. Leg. 21621',
    };
  }

  if (buscarInversion === 'vc') {
    return {
      tipo: 'S.A.',
      razon: 'La presencia de Venture Capital requiere una S.A. (Art. 50 LGS): permite emisión de acciones con valor nominal, distintas series (ordinarias/preferentes) y no tiene límite de accionistas.',
      articulo: 'Art. 50–254 LGS',
    };
  }

  if (ns <= 20 && capital <= 5_000_000 && buscarInversion !== 'vc') {
    return {
      tipo: 'S.A.C.',
      razon: `Con ${ns} socios y S/ ${capital.toLocaleString('es-PE')} de capital, la S.A.C. (Art. 234 LGS) es óptima: responsabilidad limitada, acciones con derecho de adquisición preferente, estatuto flexible y menor costo notarial.`,
      articulo: 'Art. 234–248 LGS',
    };
  }

  if (ns <= 20 && capital < 100_000) {
    return {
      tipo: 'S.R.L.',
      razon: 'Capital reducido y socios conocidos. La S.R.L. (Art. 283 LGS) tiene menor costo de constitución y administración simplificada. No emite acciones sino participaciones.',
      articulo: 'Art. 283–294 LGS',
    };
  }

  return {
    tipo: 'S.A.',
    razon: 'La escala del negocio o la búsqueda de inversión requieren una S.A. sin límite de accionistas y con capacidad de emitir obligaciones.',
    articulo: 'Art. 50–254 LGS',
  };
}
