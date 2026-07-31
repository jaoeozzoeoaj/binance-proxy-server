const express = require('express');
const fetch = require('node-fetch');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use('/api', async (req, res) => {
  try {
    const targetUrl = `https://api.binance.com${req.url}`;
    
    const response = await fetch(targetUrl, {
      method: req.method,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Content-Type': 'application/json',
        ...(req.headers['x-mbx-apikey'] ? { 'X-MBX-APIKEY': req.headers['x-mbx-apikey'] } : {})
      },
      ...(['POST', 'PUT'].includes(req.method) ? { body: JSON.stringify(req.body) } : {})
    });

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    res.status(response.status).send(data);
  } catch (err) {
    console.error('Proxy Error:', err);
    res.status(500).json({ error: 'Proxy failed', details: err.message });
  }
});

app.get('/', (req, res) => {
  res.send('Binance Proxy Server is running!');
});

app.listen(PORT, () => {
  console.log(`Proxy server running on port ${PORT}`);
});