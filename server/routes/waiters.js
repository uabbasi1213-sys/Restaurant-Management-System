import { Router } from 'express';
import db from '../database.js';
import { authenticate } from '../middleware/auth.js';
import { logAudit } from '../middleware/audit.js';

const router = Router();
router.use(authenticate);

// GET /api/waiters
router.get('/', (req, res) => {
  const restaurantId = req.user.restaurant_id || 1;
  const waiters = db.prepare(`
    SELECT * FROM waiters WHERE restaurant_id = ? ORDER BY name ASC
  `).all(restaurantId);
  res.json(waiters || []);
});

// POST /api/waiters
router.post('/', (req, res) => {
  const { name, phone, commission_rate } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Waiter name is required' });
  }

  const restaurantId = req.user.restaurant_id || 1;
  const rate = parseFloat(commission_rate) || 2.0;

  const result = db.prepare(`
    INSERT INTO waiters (name, phone, commission_rate, is_active, balance, restaurant_id)
    VALUES (?, ?, ?, 1, 0, ?)
  `).run(name.trim(), phone || null, rate, restaurantId);

  logAudit(req.user.id, req.user.username, 'ADD', 'Waiters', `Added waiter: ${name}`);
  res.status(201).json({ id: result.lastInsertRowid, message: 'Waiter created successfully' });
});

// PUT /api/waiters/:id
router.put('/:id', (req, res) => {
  const restaurantId = req.user.restaurant_id || 1;
  const waiter = db.prepare('SELECT * FROM waiters WHERE id = ? AND restaurant_id = ?').get(req.params.id, restaurantId);
  if (!waiter) return res.status(404).json({ error: 'Waiter not found' });

  const { name, phone, commission_rate, is_active } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Waiter name is required' });

  const rate = parseFloat(commission_rate) !== undefined ? parseFloat(commission_rate) : waiter.commission_rate;
  const active = is_active !== undefined ? (is_active ? 1 : 0) : waiter.is_active;

  db.prepare(`
    UPDATE waiters 
    SET name = ?, phone = ?, commission_rate = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND restaurant_id = ?
  `).run(name.trim(), phone || null, rate, active, req.params.id, restaurantId);

  logAudit(req.user.id, req.user.username, 'EDIT', 'Waiters', `Updated waiter: ${name}`);
  res.json({ message: 'Waiter updated' });
});

// DELETE /api/waiters/:id
router.delete('/:id', (req, res) => {
  const restaurantId = req.user.restaurant_id || 1;
  const waiter = db.prepare('SELECT * FROM waiters WHERE id = ? AND restaurant_id = ?').get(req.params.id, restaurantId);
  if (!waiter) return res.status(404).json({ error: 'Waiter not found' });

  db.prepare('DELETE FROM waiters WHERE id = ? AND restaurant_id = ?').run(req.params.id, restaurantId);
  logAudit(req.user.id, req.user.username, 'DELETE', 'Waiters', `Deleted waiter: ${waiter.name}`);
  res.json({ message: 'Waiter deleted' });
});

// GET /api/waiters/:id/payments
router.get('/:id/payments', (req, res) => {
  const restaurantId = req.user.restaurant_id || 1;
  const payments = db.prepare(`
    SELECT * FROM waiter_payments WHERE waiter_id = ? AND restaurant_id = ? ORDER BY created_at DESC
  `).all(req.params.id, restaurantId);
  res.json(payments || []);
});

// POST /api/waiters/:id/payments (Pay commission to waiter)
router.post('/:id/payments', (req, res) => {
  const restaurantId = req.user.restaurant_id || 1;
  const waiter = db.prepare('SELECT * FROM waiters WHERE id = ? AND restaurant_id = ?').get(req.params.id, restaurantId);
  if (!waiter) return res.status(404).json({ error: 'Waiter not found' });

  const { amount, description, date } = req.body;
  const numAmount = parseFloat(amount);
  if (!numAmount || numAmount <= 0) {
    return res.status(400).json({ error: 'Valid payment amount is required' });
  }

  const payDate = date || new Date().toISOString().slice(0, 10);

  const result = db.prepare(`
    INSERT INTO waiter_payments (waiter_id, amount, description, date, restaurant_id)
    VALUES (?, ?, ?, ?, ?)
  `).run(req.params.id, numAmount, description || 'Commission Payment', payDate, restaurantId);

  // Deduct from balance or track
  const newBal = (parseFloat(waiter.balance) || 0) - numAmount;
  db.prepare('UPDATE waiters SET balance = ? WHERE id = ?').run(newBal, req.params.id);

  logAudit(req.user.id, req.user.username, 'PAYMENT', 'Waiters', `Paid Rs. ${numAmount} to waiter: ${waiter.name}`);
  res.status(201).json({ id: result.lastInsertRowid, message: 'Payment recorded', balance: newBal });
});

export default router;
