const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Crear una empresa con sus socios
router.post('/', async (req, res) => {
  const { razonSocial, objetoSocial, capital, buscarInversion, bienesNoDinerarios, socios, tipoSocietario } = req.body;
  
  try {
    const nuevaEmpresa = await prisma.empresa.create({
      data: {
        razonSocial,
        objetoSocial,
        capital: parseFloat(capital),
        buscarInversion,
        bienesNoDin: bienesNoDinerarios,
        tipoSocietario,
        socios: {
          create: socios.map(s => ({
            nombre: s.nombre,
            pct: parseFloat(s.pct)
          }))
        }
      },
      include: {
        socios: true
      }
    });
    res.json(nuevaEmpresa);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al guardar la empresa' });
  }
});

// Listar todas las empresas guardadas
router.get('/', async (req, res) => {
  try {
    const empresas = await prisma.empresa.findMany({
      include: { socios: true },
      orderBy: { creadoEn: 'desc' }
    });
    res.json(empresas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener las empresas' });
  }
});

// Eliminar una empresa
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    // Prisma con SQLite puede requerir borrar relaciones manualmente si no hay onDelete: Cascade configurado en la db push
    await prisma.socio.deleteMany({
      where: { empresaId: parseInt(id) }
    });
    
    await prisma.empresa.delete({
      where: { id: parseInt(id) }
    });
    
    res.json({ message: 'Empresa eliminada correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar la empresa' });
  }
});

module.exports = router;
