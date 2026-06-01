const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

const chatRoutes = require('./routes/chat');
const simulacionRoutes = require('./routes/simulacion');
const empresaRoutes = require('./routes/empresa');

app.use('/api/chat', chatRoutes);
app.use('/api/simulacion', simulacionRoutes);
app.use('/api/empresa', empresaRoutes);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
