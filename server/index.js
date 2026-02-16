const express = require('express');
const path = require('path');
const paymentsRouter = require('./routes/payments');
require('dotenv').config();

const app = express();

// 1️⃣ Stripe webhook: must use raw body FIRST
app.use('/payments/webhook', express.raw({ type: 'application/json' }));

// 2️⃣ Then JSON parser for everything else
app.use(express.json());

// 3️⃣ Serve static success/cancel pages
app.get('/success', (req, res) => {
  res.sendFile(path.join(__dirname, 'success.html'));
});

app.get('/cancel', (req, res) => {
  res.sendFile(path.join(__dirname, 'cancel.html'));
});

// 4️⃣ Mount your main payment routes
app.use('/payments', paymentsRouter);

// 5️⃣ Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
