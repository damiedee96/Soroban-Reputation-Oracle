import { Server } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { logger } from '../utils/logger';

interface SubscriptionMessage {
  type: 'subscribe' | 'unsubscribe';
  address: string;
}

const subscriptions = new Map<string, Set<WebSocket>>();

export function setupWebSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    logger.info('WebSocket client connected');

    ws.on('message', (raw) => {
      try {
        const msg: SubscriptionMessage = JSON.parse(raw.toString());

        if (msg.type === 'subscribe') {
          if (!subscriptions.has(msg.address)) {
            subscriptions.set(msg.address, new Set());
          }
          subscriptions.get(msg.address)!.add(ws);
          ws.send(JSON.stringify({ type: 'subscribed', address: msg.address }));
        }

        if (msg.type === 'unsubscribe') {
          subscriptions.get(msg.address)?.delete(ws);
        }
      } catch {
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
      }
    });

    ws.on('close', () => {
      // Remove from all subscriptions
      subscriptions.forEach((clients) => clients.delete(ws));
      logger.info('WebSocket client disconnected');
    });
  });

  logger.info('WebSocket server initialized');
  return wss;
}

/** Broadcast a score update to all subscribers of an address */
export function broadcastScoreUpdate(address: string, data: unknown) {
  const clients = subscriptions.get(address);
  if (!clients) return;

  const payload = JSON.stringify({ type: 'score_updated', address, data });
  clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    }
  });
}
