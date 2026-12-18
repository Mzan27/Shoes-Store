import { matchesOrderQuery, orderEvents, orderService } from './order.service.js';
import { store } from '../../config/firestore.js';
import { sendCreated, sendError, sendSuccess } from '../../shared/utils/apiResponse.js';

export const orderController = {
  async index(req, res) {
    const orders = await orderService.list(req.query.status, req.query.search);
    return sendSuccess(res, orders, 'OK', 200, { count: orders.length });
  },

  async track(req, res) {
    const order = await orderService.track(req.params.query);
    if (!order) return sendError(res, 'រកមិនឃើញការបញ្ជាទិញនេះទេ (Order not found)', 404);
    return sendSuccess(res, order);
  },

  async streamTrack(req, res) {
    const query = String(req.params.query || '').trim();

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    let closed = false;

    const sendEvent = (eventName, data) => {
      if (closed || res.writableEnded) return;
      res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    const pushSnapshot = async (eventName = 'snapshot') => {
      try {
        const orders = await orderService.trackAll(query);
        sendEvent(eventName, {
          query,
          orders,
          timestamp: new Date().toISOString(),
        });
      } catch {
        // ignore transient read errors on stream
      }
    };

    await pushSnapshot('snapshot');

    const onOrderUpdated = ({ order }) => {
      if (matchesOrderQuery(order, query)) {
        pushSnapshot('update');
      }
    };

    orderEvents.on('order:updated', onOrderUpdated);

    // Optional live Firestore listener if running with Cloud Firestore
    let unsubscribeFirestore = null;
    if (store.mode === 'firestore' && store.firestore) {
      try {
        let initialFirestoreSnap = true;
        unsubscribeFirestore = store.firestore.collection('orders').onSnapshot(
          () => {
            if (initialFirestoreSnap) {
              initialFirestoreSnap = false;
              return;
            }
            pushSnapshot('update');
          },
          () => {}
        );
      } catch {
        // ignore if Firestore listener fails
      }
    }

    const heartbeat = setInterval(() => {
      if (!closed && !res.writableEnded) {
        res.write(`: heartbeat ${Date.now()}\n\n`);
      }
    }, 20000);

    req.on('close', () => {
      closed = true;
      clearInterval(heartbeat);
      orderEvents.off('order:updated', onOrderUpdated);
      if (typeof unsubscribeFirestore === 'function') {
        unsubscribeFirestore();
      }
      if (!res.writableEnded) res.end();
    });
  },

  async show(req, res) {
    const order = await orderService.findById(req.params.id);
    if (!order) return sendError(res, 'Order not found', 404);
    return sendSuccess(res, order);
  },

  async store(req, res) {
    if (!Array.isArray(req.body?.items) || req.body.items.length === 0) {
      return sendError(res, 'សូមជ្រើសរើសទំនិញយ៉ាងតិច ១ មុខ (Order items required)', 422);
    }
    const order = await orderService.create(req.body);
    return sendCreated(res, order, 'Order placed successfully');
  },

  async updateStatus(req, res) {
    const order = await orderService.updateStatus(req.params.id, req.body || {});
    if (!order) return sendError(res, 'Order not found', 404);
    return sendSuccess(res, order, 'Order status updated');
  },

  async destroy(req, res) {
    const deleted = await orderService.delete(req.params.id);
    if (!deleted) return sendError(res, 'Order not found', 404);
    return sendSuccess(res, null, 'Order deleted successfully');
  },

  async clear(_req, res) {
    await orderService.clearAll();
    return sendSuccess(res, null, 'All orders cleared');
  },
};
