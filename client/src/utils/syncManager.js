/**
 * Offline-First Sync Manager
 * Automatically queues operations when offline and syncs them to Supabase when online.
 */

const SYNC_QUEUE_KEY = 'restaurant_offline_sync_queue';
const OFFLINE_ORDERS_KEY = 'restaurant_offline_orders';
const CACHE_MENU_KEY = 'restaurant_cached_menu';
const CACHE_CATS_KEY = 'restaurant_cached_categories';
const CACHE_TABLES_KEY = 'restaurant_cached_tables';

class SyncManager {
  constructor() {
    this.isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    this.isSyncing = false;
    this.listeners = new Set();
    this.supabase = null;

    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.notify();
        this.syncNow();
      });

      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.notify();
      });

      // Periodic check & sync every 15 seconds
      setInterval(() => {
        if (typeof navigator !== 'undefined') {
          const onlineNow = navigator.onLine;
          if (onlineNow !== this.isOnline) {
            this.isOnline = onlineNow;
            this.notify();
          }
        }
        if (this.isOnline && this.getPendingCount() > 0 && !this.isSyncing) {
          this.syncNow();
        }
      }, 15000);
    }
  }

  setSupabaseClient(client) {
    this.supabase = client;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.getStatus());
    return () => this.listeners.delete(listener);
  }

  notify() {
    const status = this.getStatus();
    this.listeners.forEach((fn) => {
      try {
        fn(status);
      } catch (err) {
        console.error('Sync listener error:', err);
      }
    });
  }

  getStatus() {
    return {
      isOnline: this.isOnline,
      pendingCount: this.getPendingCount(),
      isSyncing: this.isSyncing
    };
  }

  getQueue() {
    try {
      return JSON.parse(localStorage.getItem(SYNC_QUEUE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  saveQueue(queue) {
    try {
      localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue));
    } catch (e) {
      console.warn('Failed to save sync queue:', e);
    }
    this.notify();
  }

  getPendingCount() {
    return this.getQueue().length;
  }

  // Add an item to sync queue
  enqueue(type, payload) {
    const queue = this.getQueue();
    const item = {
      id: 'sync_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      type, // 'CREATE_ORDER' | 'UPDATE_ORDER' | 'WAITER_PAYMENT' | 'CUSTOMER_PAYMENT'
      payload,
      timestamp: new Date().toISOString(),
      retryCount: 0
    };
    queue.push(item);
    this.saveQueue(queue);
    return item;
  }

  // Offline Orders Storage
  getOfflineOrders() {
    try {
      return JSON.parse(localStorage.getItem(OFFLINE_ORDERS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  saveOfflineOrders(orders) {
    try {
      localStorage.setItem(OFFLINE_ORDERS_KEY, JSON.stringify(orders));
    } catch {}
  }

  addOfflineOrder(order) {
    const orders = this.getOfflineOrders();
    // Prepend new offline order
    orders.unshift(order);
    this.saveOfflineOrders(orders);
  }

  updateOfflineOrder(orderId, updateData) {
    const orders = this.getOfflineOrders();
    const updated = orders.map(o => String(o.id) === String(orderId) ? { ...o, ...updateData } : o);
    this.saveOfflineOrders(updated);
  }

  removeOfflineOrder(orderId) {
    const orders = this.getOfflineOrders();
    const remaining = orders.filter(o => String(o.id) !== String(orderId));
    this.saveOfflineOrders(remaining);
  }

  // Cache helper for offline browsing
  cacheData(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {}
  }

  getCachedData(key, fallback = []) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch {
      return fallback;
    }
  }

  // Main sync function: push offline items to Supabase
  async syncNow() {
    if (this.isSyncing) return;
    if (!this.supabase) {
      console.warn('SyncManager: Supabase client not set yet.');
      return;
    }
    const queue = this.getQueue();
    if (queue.length === 0) return;

    this.isSyncing = true;
    this.notify();

    const remainingQueue = [];

    for (const item of queue) {
      try {
        let success = false;

        if (item.type === 'CREATE_ORDER') {
          const { orderToInsert, cartItems, tenant_id } = item.payload;
          
          // Avoid duplicate insertion by order_number check
          let existing = null;
          try {
            const { data } = await this.supabase
              .from('orders')
              .select('id, order_number')
              .eq('order_number', orderToInsert.order_number)
              .maybeSingle();
            existing = data;
          } catch {}

          let finalOrder = existing;
          if (!finalOrder) {
            const cleanInsert = { ...orderToInsert };
            delete cleanInsert.id; // Let database generate id or keep UUID if compatible
            delete cleanInsert.waiter_id; // Safe fallback
            delete cleanInsert.waiter_name;

            const res = await this.supabase.from('orders').insert([cleanInsert]).select().single();
            if (res.data) {
              finalOrder = res.data;
            } else if (res.error) {
              throw res.error;
            }
          }

          if (finalOrder && cartItems && cartItems.length > 0) {
            const itemPayloads = cartItems.map(it => {
              const cp = { ...it, order_id: finalOrder.id };
              delete cp.id;
              if (tenant_id) cp.tenant_id = tenant_id;
              return cp;
            });
            await this.supabase.from('order_items').insert(itemPayloads);
          }

          // Successfully synced to cloud: remove from offline orders
          if (item.payload.offlineId) {
            this.removeOfflineOrder(item.payload.offlineId);
          }
          success = true;
        } else if (item.type === 'UPDATE_ORDER') {
          const { id, updateData } = item.payload;
          if (!id.startsWith('offline_')) {
            await this.supabase.from('orders').update(updateData).eq('id', id);
          }
          success = true;
        } else if (item.type === 'WAITER_PAYMENT') {
          const { paymentRecord } = item.payload;
          await this.supabase.from('waiter_payments').insert([paymentRecord]);
          success = true;
        }

        if (!success) {
          item.retryCount = (item.retryCount || 0) + 1;
          remainingQueue.push(item);
        }
      } catch (err) {
        console.warn('Sync failed for item:', item, err);
        item.retryCount = (item.retryCount || 0) + 1;
        // Keep in queue if network error, drop if exceeded 10 tries
        if (item.retryCount < 10) {
          remainingQueue.push(item);
        }
      }
    }

    this.saveQueue(remainingQueue);
    this.isSyncing = false;
    this.notify();
  }
}

export const syncManager = new SyncManager();
export { CACHE_MENU_KEY, CACHE_CATS_KEY, CACHE_TABLES_KEY };
