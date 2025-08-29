import express from "express";
import db from "../db.js";

const router = express.Router();

// Ambil semua produk
router.get("/", async (req, res) => {
  const [rows] = await db.query(`
    SELECT p.id, p.name, p.price, p.img, c.name AS category
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
  `);
  res.json(rows);
});

export default router;