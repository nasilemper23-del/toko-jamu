import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";
import bcrypt from "bcrypt";

const app = express();
app.use(cors());
app.use(express.json());

// DB Connection
const db = await mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "toko_jamu",
});

// ================== AUTH / CUSTOMER ==================
// Register
app.post("/api/register", async (req, res) => {
  const { name, address, phone, email, password } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO customers (name, address, phone, email, password) VALUES (?, ?, ?, ?, ?)",
      [name, address, phone, email, hashed]
    );
    res.json({ id: result.insertId, name, email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query("SELECT * FROM customers WHERE email = ?", [email]);
    if (rows.length === 0) return res.status(400).json({ error: "Email tidak ditemukan" });

    const customer = rows[0];
    const match = await bcrypt.compare(password, customer.password);
    if (!match) return res.status(400).json({ error: "Password salah" });

    res.json({ id: customer.id, name: customer.name, email: customer.email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================== PRODUCTS ==================
app.get("/api/products", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM products");
  res.json(rows);
});

app.post("/api/products", async (req, res) => {
  const { name, price, img, category } = req.body;
  const [result] = await db.query(
    "INSERT INTO products (name, price, img, category) VALUES (?, ?, ?, ?)",
    [name, price, img, category]
  );
  res.json({ id: result.insertId, name, price, img, category });
});

// ================== ORDERS ==================
app.post("/api/orders", async (req, res) => {
  const { order_code, customer_id, total, payment_method, items } = req.body;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [orderResult] = await conn.query(
      "INSERT INTO orders (order_code, customer_id, total, payment_method) VALUES (?, ?, ?, ?)",
      [order_code, customer_id, total, payment_method]
    );
    const orderId = orderResult.insertId;

    for (const item of items) {
      await conn.query(
        "INSERT INTO order_items (order_id, product_id, qty, price) VALUES (?, ?, ?, ?)",
        [orderId, item.product_id, item.qty, item.price]
      );
    }

    await conn.commit();
    res.json({ id: orderId, order_code, total, payment_method, items });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// Get orders by customer
app.get("/api/orders/:customerId", async (req, res) => {
  const { customerId } = req.params;
  const [rows] = await db.query("SELECT * FROM orders WHERE customer_id = ?", [customerId]);
  res.json(rows);
});

// ================== SERVER ==================
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));