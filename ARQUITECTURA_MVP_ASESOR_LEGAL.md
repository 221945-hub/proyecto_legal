# MVP — Asesor Legal Virtual
## Gestión Tecnológica · Arquitectura Societaria · Cumplimiento Normativo Peruano

---

## STACK TECNOLÓGICO

| Capa | Tecnología | Justificación |
|------|-----------|---------------|
| Frontend | React 18 + Vite | SPA rápida, componentes reutilizables |
| Estilos | Tailwind CSS | Utilidades sin CSS personalizado |
| PDF | jsPDF | Generación de PDF en el navegador (sin servidor) |
| Backend API | Node.js + Express | Ligero, rápido, ideal para APIs REST |
| IA (LLM) | API de OpenAI (ChatGPT) | Asesoría legal por texto vía GPT-4 |
| Base de datos | SQLite (dev) / PostgreSQL (prod) | Almacena empresas, socios, simulaciones |
| ORM | Prisma | Migrations y queries tipados |
| Autenticación | JWT + bcrypt | Sesiones seguras sin OAuth externo |
| Despliegue | Vercel (frontend) + Railway (backend) | Gratis/barato para MVP |

---

## ESTRUCTURA DE CARPETAS

```
asesor-legal-mvp/
├── frontend/                    # React + Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── EmpresaForm.jsx        # Formulario configuración empresa
│   │   │   ├── RecomendacionCard.jsx  # Resultado del análisis legal
│   │   │   ├── SimuladorPanel.jsx     # Dilución y venta
│   │   │   ├── DocumentosPanel.jsx    # Generador PDF/TXT
│   │   │   ├── NormativaTable.jsx     # Matriz legal
│   │   │   └── ChatAsistente.jsx      # Chat con ChatGPT
│   │   ├── hooks/
│   │   │   └── useEmpresa.js          # Estado global empresa/socios
│   │   ├── lib/
│   │   │   ├── calcularRecomendacion.js
│   │   │   ├── validarLegal.js
│   │   │   ├── simularEscenario.js
│   │   │   └── generadorDocumentos.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/                     # Node.js + Express
│   ├── src/
│   │   ├── routes/
│   │   │   ├── empresa.js     # CRUD empresa y socios
│   │   │   ├── analisis.js    # Análisis y recomendaciones
│   │   │   ├── simulacion.js  # Escenarios societarios
│   │   │   └── chat.js        # Proxy a API ChatGPT
│   │   ├── controllers/
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   └── prisma/
│   │       └── schema.prisma
│   ├── .env
│   └── package.json
│
└── README.md
```

---

## FRONTEND — CÓDIGO PRINCIPAL

### `frontend/src/lib/calcularRecomendacion.js`
```javascript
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
```

### `frontend/src/lib/validarLegal.js`
```javascript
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
```

### `frontend/src/lib/simularEscenario.js`
```javascript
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
```

### `frontend/src/lib/generadorDocumentos.js`
```javascript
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

Suscrito por todos los socios.
`;

  const splitText = doc.splitTextToSize(minutaTexto, 170);
  doc.text(splitText, 20, 50);

  doc.save(`minuta_${empresa.razonSocial.replace(/\s/g, '_')}.pdf`);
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
```

---

## BACKEND — CÓDIGO PRINCIPAL

### `backend/src/routes/chat.js`
```javascript
const express = require('express');
const router = express.Router();
const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * POST /api/chat
 * Body: { mensaje, empresa, socios, historial }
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
      model: 'gpt-4-turbo-preview',
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      max_tokens: 500,
      temperature: 0.3,
    });

    const respuesta = completion.choices[0].message.content;
    res.json({ respuesta, tokens: completion.usage });
  } catch (err) {
    console.error('OpenAI error:', err.message);
    res.status(500).json({ error: 'Error al consultar la IA' });
  }
});

module.exports = router;
```

### `backend/src/routes/simulacion.js`
```javascript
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
```

### `backend/prisma/schema.prisma`
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Empresa {
  id              Int       @id @default(autoincrement())
  razonSocial     String
  objetoSocial    String
  capital         Float
  tipoSocietario  String?
  buscarInversion String    @default("no")
  bienesNoDin     Boolean   @default(false)
  creadoEn        DateTime  @default(now())
  socios          Socio[]
  simulaciones    Simulacion[]
}

model Socio {
  id        Int     @id @default(autoincrement())
  nombre    String
  pct       Float
  empresaId Int
  empresa   Empresa @relation(fields: [empresaId], references: [id])
}

model Simulacion {
  id         Int      @id @default(autoincrement())
  tipo       String   // 'dilucion' | 'venta'
  datos      String   // JSON serializado
  resultado  String   // JSON serializado
  empresaId  Int
  empresa    Empresa  @relation(fields: [empresaId], references: [id])
  creadoEn   DateTime @default(now())
}
```

### `backend/.env`
```env
DATABASE_URL="file:./dev.db"
OPENAI_API_KEY="sk-..."
JWT_SECRET="tu_secreto_jwt"
PORT=3001
```

---

## INSTALACIÓN Y EJECUCIÓN

### Frontend
```bash
cd frontend
npm create vite@latest . -- --template react
npm install jspdf tailwindcss autoprefixer
npm run dev
```

### Backend
```bash
cd backend
npm init -y
npm install express openai prisma @prisma/client cors dotenv
npx prisma init
npx prisma db push
node src/index.js
```

---

## FLUJO DE DATOS (BPMN simplificado)

```
Usuario ingresa datos
        ↓
calcularRecomendacion() → tipo societario + razón legal
        ↓
validarLegal() → alertas: límite socios, capital, bienes
        ↓
simularEscenario(tipo)
  ├── 'dilucion' → nuevo % de todos los socios + adendaDisponible=true
  └── 'venta'    → Carta Oferta Preferente (Art. 237 LGS)
        ↓
Generadores de documentos
  ├── generarMinutaPDF()    → jsPDF, splitTextToSize(texto, 180)
  ├── generarActaJunta()    → .txt descargable
  ├── generarAdenda()       → solo si adendaDisponible
  └── generarChecklist()    → PDF con 7 pasos SUNARP, S/ 650 total
        ↓
Chat IA (ChatGPT/Claude) → consultas legales contextualizadas
```

---

## DESPLIEGUE RECOMENDADO

| Servicio | Plataforma | Costo |
|---------|-----------|-------|
| Frontend | Vercel | Gratis |
| Backend API | Railway | Gratis (500h/mes) |
| Base de datos | Railway PostgreSQL | Gratis en MVP |
| Dominio | Namecheap | ~$10/año |

---

*MVP desarrollado para el curso de Gestión Tecnológica — Arquitectura de Procesos y Cumplimiento Normativo.*
*Base normativa: Ley N° 26887 (LGS), DL 1049, Ley 27269, Ley 27693.*
