const express = require('express');
const app = express();

const API_KEY = process.env.API_KEY || 'change-me';
const PORT    = process.env.PORT    || 3000;

const clients = new Set();

// Browser connects here to receive live alerts
app.get('/events', (req, res) => {
    res.set({
        'Content-Type':  'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection':    'keep-alive',
    });
    res.flushHeaders();
    clients.add(res);
    req.on('close', () => clients.delete(res));
});

// ESP32 POSTs here when motion is detected
app.post('/alert', (req, res) => {
    if (req.headers['x-api-key'] !== API_KEY) {
        return res.status(401).send('Unauthorized');
    }
    for (const client of clients) {
        client.write('data: motion\n\n');
    }
    res.sendStatus(200);
});

// Serve the frontend
app.get('/', (req, res) => res.send(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>PIR Alerts</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: sans-serif; background: #0f172a; color: #e2e8f0; padding: 24px; }
    h1 { font-size: 1.4rem; margin-bottom: 16px; }
    #badge {
      display: inline-block; padding: 4px 12px; border-radius: 999px;
      font-size: 0.8rem; font-weight: 600; margin-bottom: 20px;
      background: #334155; color: #94a3b8;
    }
    #badge.on { background: #14532d; color: #4ade80; }
    #log { display: flex; flex-direction: column; gap: 8px; }
    .card {
      background: #1e293b; border-left: 4px solid #ef4444;
      border-radius: 6px; padding: 12px 16px;
      display: flex; justify-content: space-between; align-items: center;
    }
    .label { font-weight: 600; color: #fca5a5; }
    .time  { font-size: 0.8rem; color: #64748b; }
    #empty { color: #475569; font-size: 0.9rem; margin-top: 8px; }
  </style>
</head>
<body>
  <h1>PIR Motion Alerts</h1>
  <div id="badge">Connecting...</div>
  <button onclick="clearLog()" style="margin-bottom:16px;padding:6px 14px;background:#1e293b;color:#94a3b8;border:1px solid #334155;border-radius:6px;cursor:pointer;">Clear log</button>
  <div id="log"><div id="empty">No motion detected yet.</div></div>
  <script>
    const badge = document.getElementById('badge');
    const log   = document.getElementById('log');
    const MAX   = 50;

    function clearLog() {
      log.innerHTML = '<div id="empty">No motion detected yet.</div>';
    }

    const es = new EventSource('/events');
    es.onopen    = () => { badge.textContent = 'Live'; badge.classList.add('on'); };
    es.onerror   = () => { badge.textContent = 'Reconnecting...'; badge.classList.remove('on'); };
    es.onmessage = ({ data }) => {
      if (data !== 'motion') return;
      document.getElementById('empty')?.remove();
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML =
        '<span class="label">Motion detected</span>' +
        '<span class="time">' + new Date().toLocaleString() + '</span>';
      log.prepend(card);
      while (log.children.length > MAX) log.removeChild(log.lastChild);
    };
  </script>
</body>
</html>`));

app.listen(PORT, () => console.log(`Listening on port ${PORT}`));
