const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const { randomUUID } = require('crypto');

const API_PORT = 8080;
const ASYNC_PORT = 8082;

const apiApp = express();
apiApp.use(cors());
apiApp.use(express.json());

apiApp.get('/api/credentials', (req, res) => {
  const user_ref = req.query.user_ref || 'guest';
  const channelRef = `channel-${user_ref}-${Date.now()}`;
  const channelSecret = randomUUID();

  res.json({
    channelRef,
    channelSecret,
  });
});

apiApp.get('/api/business', (req, res) => {
  const { channel_ref, user_ref, delay = '0', correlationId } = req.query;
  const delayMs = Math.max(0, parseInt(delay, 10) || 0);

  res.json({
    status: 'accepted',
    channel_ref,
    user_ref,
    correlationId,
    delay: delayMs,
  });

  const businessEvent = {
    event: 'businessEvent',
    payload: {
      title: 'Mock business event',
      detail: `Mock business event for channel ${channel_ref} and correlation ${correlationId}`,
      channelRef: channel_ref,
      user_ref,
      correlationId,
      timestamp: new Date().toISOString(),
    },
  };

  setTimeout(() => {
    broadcastEvent(businessEvent);
  }, delayMs);
});

apiApp.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

const asyncApp = express();
asyncApp.use(cors());

const sseClients = new Set();
const asyncServer = http.createServer(asyncApp);
const wss = new WebSocket.Server({ server: asyncServer });

function sendSseEvent(res, event) {
  res.write(`event: ${event.event}\n`);
  res.write(`data: ${JSON.stringify(event.payload || event.data || {})}\n\n`);
}

function broadcastEvent(event) {
  const payload = JSON.stringify(event);

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });

  sseClients.forEach((res) => {
    sendSseEvent(res, event);
  });
}

asyncApp.get('/', (req, res) => {
  const accept = req.headers.accept || '';

  if (accept.includes('text/event-stream')) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write(': connected\n\n');

    sseClients.add(res);

    const keepAlive = setInterval(() => {
      if (!res.writableEnded) {
        res.write(': heartbeat\n\n');
      }
    }, 20000);

    res.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });

    return;
  }

  res.json({
    status: 'async mock server',
    ws: `ws://localhost:${ASYNC_PORT}`,
    sse: `http://localhost:${ASYNC_PORT}`,
  });
});

wss.on('connection', (ws, req) => {
  console.log('Cliente WebSocket conectado');

  const creditOfferPayload = {
    output: {
      companyDTO: {
        correoElectronico: 'example@baia.com.co',
        diaCorte: 0,
        diaPago: 5,
        nombre: 'REMEO MEDICAL SERVICES',
        numeroConvenio: '21215',
        numeroIdentificacion: '00007687687715721',
        tipoIdentificacion: null,
        celular: '3023516881',
      },
      product: {
        awardAmount: '27620000',
        productCode: '4',
        terms: [84, 96],
        termsSeguroDesempleo: [84, 96],
        name: null,
        amount: null,
      },
    },
    status: 'success',
    detail: null,
  };

  ws.send(JSON.stringify({
    event: 'event.businessEvent',
    payload: { service: 'creditOffer', response: creditOfferPayload },
    correlation_id: randomUUID(),
    message_id: randomUUID(),
  }));

  ws.on('message', (message) => {
    try {
      const payload = JSON.parse(message.toString());
      console.log('WS client message:', payload);
    } catch {
      console.log('WS client message:', message.toString());
    }
  });

  ws.on('close', () => {
    console.log('Cliente WebSocket desconectado');
  });
});

asyncServer.listen(ASYNC_PORT, () => {
  console.log(`Async server running on http://localhost:${ASYNC_PORT}`);
  console.log(`WebSocket server running on ws://localhost:${ASYNC_PORT}`);
});

apiApp.listen(API_PORT, () => {
  console.log(`API mock server running on http://localhost:${API_PORT}`);
});
