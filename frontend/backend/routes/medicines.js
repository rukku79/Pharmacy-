const express = require("express");
const Medicine = require("../models/Medicine");

const router = express.Router();

// GET /api/medicines - list all medicines
router.get("/", async (req, res) => {
  try {
    const medicines = await Medicine.find().sort({ createdAt: -1 });
    res.json(medicines);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch medicines" });
  }
});

// POST /api/medicines - create new medicine
router.post("/", async (req, res) => {
  try {
    const { name, company, price, stock } = req.body;
    const med = await Medicine.create({ name, company, price, stock });
    res.status(201).json(med);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Failed to create medicine" });
  }
});

// DELETE /api/medicines/:id - delete medicine
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await Medicine.findByIdAndDelete(id);
    res.json({ message: "Medicine deleted" });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Failed to delete medicine" });
  }
});

module.exports = router;

