const express = require('express');
const app = express();

// Simula serviço externo instável: falha nas primeiras (failCount) chamadas
const serviceState = { callCount: 0, failCount: 2 };
app.post('/reset', (req, res) => {
  serviceState.callCount = 0;
  serviceState.failCount = req.body.failCount ?? 2;
  res.json({ ok: true });
});

function callUnstableService() {
  serviceState.callCount++;
  if (serviceState.callCount <= serviceState.failCount) {
    const err = new Error('Service temporarily unavailable');
    err.status = 503;
    throw err;
  }
  return { data: 'success', attempt: serviceState.callCount };
}

// BUG: sem retry — falha na primeira tentativa sem retentar
// Implementar retry com até 3 tentativas e delay de 100ms entre elas
app.get('/fetch-data', async (req, res) => {
  try {
    const data = callUnstableService();
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: e.message, attempts: 1 });
  }
});

app.listen(3000);
