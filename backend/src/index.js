require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const connectDB = require('./db');

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth',          require('./routes/auth'));
app.use('/api/products',      require('./routes/products'));
app.use('/api/orders',        require('./routes/orders'));
app.use('/api/payments',      require('./routes/payments'));
app.use('/api/deliveries',    require('./routes/deliveries'));
app.use('/api/agents',        require('./routes/agents'));

app.get('/api/health', (req, res) => res.json({ status: 'OK', db: 'MongoDB' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`LuxeRetail API running on :${PORT}`));