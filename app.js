require('dotenv').config();
const express = require('express');
const fileRoutes = require('./routes/fileRoutes');
const app = express();

app.use(express.json());
app.use('/api', fileRoutes);

app.get('/', (req, res) => res.send('Secure File Sharing API running.'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
