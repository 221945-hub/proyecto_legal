import { jsPDF } from 'jspdf';

/**
 * Genera la minuta de constitución como PDF descargable
 */
export function generarMinutaPDF({ empresa, socios, tipoRecomendado }) {
  const doc = new jsPDF();
  const fecha = new Date().toLocaleDateString('es-PE', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('MINUTA DE CONSTITUCIÓN', 105, 20, { align: 'center' });

  doc.setFontSize(12);
  doc.text(empresa.razonSocial, 105, 28, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Lima, ${fecha}`, 20, 40);

  const minutaTexto = `
SEÑOR NOTARIO:

Sírvase extender en su Registro de Escrituras Públicas, una de Constitución de Sociedad,
que otorgan los señores:

${socios.map(s => `${s.nombre}, identificado con DNI [_____], domiciliado en Lima.`).join('\n')}

ARTÍCULO 1 - DENOMINACIÓN SOCIAL
La sociedad se denomina: ${empresa.razonSocial}

ARTÍCULO 2 - TIPO SOCIETARIO  
${tipoRecomendado}, conforme a la Ley N° 26887, Ley General de Sociedades.

ARTÍCULO 3 - OBJETO SOCIAL
La sociedad tiene por objeto dedicarse a actividades de ${empresa.objetoSocial}.
Se entienden incluidos en el objeto social los actos relacionados con el mismo.

ARTÍCULO 4 - DOMICILIO
El domicilio de la sociedad es la ciudad de Lima, Perú.

ARTÍCULO 5 - DURACIÓN
La duración de la sociedad es indeterminada (Art. 22, LGS).

ARTÍCULO 6 - CAPITAL SOCIAL
El capital social es de S/ ${empresa.capital.toLocaleString('es-PE')}, íntegramente
suscrito y pagado por los socios en las proporciones siguientes:

${socios.map(s => `${s.nombre}: ${s.pct}% — S/ ${((empresa.capital * s.pct) / 100).toLocaleString('es-PE')}`).join('\n')}

ARTÍCULO 7 - GERENCIA GENERAL
La gerencia general recae en ${socios[0]?.nombre || '[por designar]'}, con las facultades
establecidas en la LGS y el presente estatuto.

FIRMAS DE LOS SOCIOS:
${socios.map(s => `${s.nombre} _______________`).join('\n')}
`;

  const splitText = doc.splitTextToSize(minutaTexto, 170);
  let y = 50;
  for (let i = 0; i < splitText.length; i++) {
    if (y > 280) {
      doc.addPage();
      y = 20;
    }
    doc.text(splitText[i], 20, y);
    y += 5;
  }

  doc.save(`minuta_${empresa.razonSocial.replace(/\\s/g, '_')}.pdf`);
}

/**
 * Genera el Acta de Junta Constitutiva en .txt
 */
export function generarActaJunta({ empresa, socios, tipoRecomendado }) {
  const fecha = new Date().toLocaleDateString('es-PE', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const acta = `
ACTA DE JUNTA CONSTITUTIVA
${empresa.razonSocial}

En la ciudad de Lima, ${fecha}, se reunieron los socios fundadores:
${socios.map(s => `- ${s.nombre} (${s.pct}%)`).join('\n')}

ORDEN DEL DÍA:
1. Constitución de la sociedad
2. Aprobación del capital social
3. Designación de la gerencia general
4. Poderes y facultades

ACUERDOS:
1. CONSTITUCIÓN: Se aprueba por unanimidad constituir ${empresa.razonSocial}
   bajo la forma societaria ${tipoRecomendado} (Ley N° 26887).

2. CAPITAL SOCIAL: Se aprueba el capital de S/ ${empresa.capital.toLocaleString('es-PE')}
   distribuido como sigue:
${socios.map(s => `   - ${s.nombre}: ${s.pct}% = S/ ${((empresa.capital * s.pct) / 100).toLocaleString('es-PE')}`).join('\n')}

3. GERENCIA GENERAL: Se designa como Gerente General a ${socios[0]?.nombre || '[por designar]'},
   con facultades de representación legal, firma de contratos, apertura de cuentas
   bancarias y demás establecidas en la LGS.

4. AUTORIZACIÓN: Se autoriza la firma de la escritura pública ante notario.

No habiendo más puntos, se da por concluida la sesión.

FIRMAS:
${socios.map(s => `${s.nombre} _______________`).join('\n')}
`.trim();

  const blob = new Blob([acta], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'acta_junta_constitutiva.txt';
  a.click();
}

/**
 * Genera adenda de aumento de capital — solo si adendaDisponible
 */
export function generarAdenda({ empresa, simulacion, adendaDisponible }) {
  if (!adendaDisponible) {
    throw new Error('Adenda no disponible. Primero simula un escenario de dilución.');
  }

  const fecha = new Date().toLocaleDateString('es-PE', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const adenda = `
ADENDA AL ESTATUTO SOCIAL — AUMENTO DE CAPITAL
${empresa.razonSocial}
Lima, ${fecha}

Por acuerdo de Junta General Extraordinaria de Socios, se modifica el Artículo 4
del Estatuto Social en los términos siguientes:

ARTÍCULO 4 MODIFICADO - CAPITAL SOCIAL
El capital social se incrementa de S/ ${empresa.capital.toLocaleString('es-PE')} a
S/ ${simulacion.capitalNuevo.toLocaleString('es-PE')}, por aporte de ${simulacion.nombreInversor}
por la suma de S/ ${simulacion.inversionNueva.toLocaleString('es-PE')}, representando
el ${simulacion.pctInversor.toFixed(2)}% del nuevo capital total.

NUEVO REPARTO:
${simulacion.reparto.map(s => `- ${s.nombre}: ${s.pctNuevo.toFixed(2)}%`).join('\n')}

Base legal: Art. 201–216, Ley N° 26887 (LGS).
Requiere elevación a escritura pública e inscripción en SUNARP.

FIRMAS DE TODOS LOS SOCIOS:
${simulacion.reparto.map(s => `${s.nombre} _______________`).join('\n')}
`.trim();

  const blob = new Blob([adenda], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'adenda_aumento_capital.txt';
  a.click();
}

/**
 * Genera checklist SUNARP como PDF
 */
export function generarChecklist() {
  const doc = new jsPDF();

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('CHECKLIST — CONSTITUCIÓN SUNARP', 105, 20, { align: 'center' });
  doc.setFontSize(11);
  doc.text('Costo estimado total: S/ 650', 105, 30, { align: 'center' });

  const pasos = [
    { num: 1, paso: 'Búsqueda y reserva de nombre', entidad: 'SUNARP', costo: 'S/ 25', plazo: '1–2 días' },
    { num: 2, paso: 'Elaboración de minuta', entidad: 'Notaría pública', costo: 'S/ 150–200', plazo: '1–3 días' },
    { num: 3, paso: 'Escritura pública e inscripción registral', entidad: 'SUNARP', costo: 'S/ 90', plazo: '5–7 días' },
    { num: 4, paso: 'Obtención de RUC empresarial', entidad: 'SUNAT', costo: 'Gratuito', plazo: 'Inmediato' },
    { num: 5, paso: 'Licencia de funcionamiento', entidad: 'Municipalidad', costo: 'S/ 80–200', plazo: '3–5 días' },
    { num: 6, paso: 'Legalización de libros contables', entidad: 'Notaría pública', costo: 'S/ 50–80', plazo: '1 día' },
    { num: 7, paso: 'Apertura de cuenta bancaria', entidad: 'Banco de preferencia', costo: 'Variable', plazo: '1 día' },
  ];

  let y = 45;
  pasos.forEach(p => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(`${p.num}. ${p.paso}`, 20, y); 
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Entidad: ${p.entidad}  |  Costo: ${p.costo}  |  Plazo: ${p.plazo}`, 25, y + 6);
    y += 18;
  });

  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.text('Generado por Asesor Legal Virtual — Estimados referenciales 2025', 20, 270);

  doc.save('checklist_sunarp.pdf');
}
