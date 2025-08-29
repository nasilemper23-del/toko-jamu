import express from "express";
import db from "../db.js";

const router = express.Router();

// Buat order baru
router.post("/", async (req, res) => {
  const { order_code, customer_id, total, items } = req.body;

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Insert order
    const [orderResult] = await conn.query(
      "INSERT INTO orders (order_code, customer_id, total) VALUES (?, ?, ?)",
      [order_code, customer_id, total]
    );
    const orderId = orderResult.insertId;

    // Insert order items
    for (const item of items) {
      await conn.query(
        "INSERT INTO order_items (order_id, product_id, qty, price) VALUES (?, ?, ?, ?)",
        [orderId, item.product_id, item.qty, item.price]
      );
    }

    await conn.commit();
    res.json({ id: orderId, order_code, customer_id, total, items });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// Ambil semua order
router.get("/", async (req, res) => {
  const [orders] = await db.query("SELECT * FROM orders ORDER BY created_at DESC");
  res.json(orders);
});

export default router;