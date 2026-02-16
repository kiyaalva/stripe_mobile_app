const express = require('express');
const cors = require('cors');
const app = express();
require('dotenv').config();

const paymentRoutes = require('./routes/payments');

app.use(cors());
app.use(express.json());

app.use('/api/payments', paymentRoutes);

app.listen(5000, () => {
  console.log('Server running on http://localhost:5000');
});
