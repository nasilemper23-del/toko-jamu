import express from "express";
import db from "../db.js";

const router = express.Router();

// Tambah customer
router.post("/", async (req, res) => {
  const { name, phone, address } = req.body;
  const [result] = await db.query(
    "INSERT INTO customers (name, phone, address) VALUES (?, ?, ?)",
    [name, phone, address]
  );
  res.json({ id: result.insertId, name, phone, address });
});

export default router;