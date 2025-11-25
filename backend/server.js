require('dotenv').config();
const express = require('express');
const path = require('path');
const BitrixClient = require('./lib/BitrixClient');

const app = express();
const PORT = process.env.PORT || 3000;
const BITRIX_WEBHOOK_BASE = process.env.BITRIX_WEBHOOK_BASE || '';

console.log('=== DEBUG ENV ===');
console.log('Webhook:', process.env.BITRIX_WEBHOOK_BASE);
console.log('Port:', process.env.PORT);
console.log('=== DEBUG ENV ===');

app.use(express.json());
app.use((req,res,next)=>{
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

// Health
app.get('/health', (req,res) => res.json({ok:true, ts: Date.now()}));

// API to fetch companies
app.get('/api/companies', async (req,res) => {
  if (!BITRIX_WEBHOOK_BASE) {
    return res.status(400).json({ok:false, error:'BITRIX_WEBHOOK_BASE not configured. See .env'});
  }
  try {
    const limit = Math.min(10000, parseInt(req.query.limit||'10000', 10));
    const client = new BitrixClient(BITRIX_WEBHOOK_BASE, { pageSize: 50, requestDelay: 120 });
    const companies = await client.getCompanies(limit);
    res.json({ ok: true, total: companies.length, data: companies });
  } catch (err) {
    console.error('Error fetching companies:', err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Serve static frontend (built)
app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});