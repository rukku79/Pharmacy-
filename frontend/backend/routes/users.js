const express = require("express");
const User = require("../models/User");

const router = express.Router();

// Ensure at least one default admin exists
async function ensureDefaultAdmin() {
  const count = await User.countDocuments({ role: "admin" });
  if (count === 0) {
    await User.create({
      name: "Administrator",
      username: "admin",
      password: "admin123", // demo only
      role: "admin"
    });
    console.log("Default admin user created: admin / admin123");
  }
}

// GET /api/users - list all users
router.get("/", async (req, res) => {
  try {
    await ensureDefaultAdmin();
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

// POST /api/users - create user
router.post("/", async (req, res) => {
  try {
    const { name, username, password, role } = req.body;
    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(400).json({ message: "Username already exists" });
    }
    const user = await User.create({ name, username, password, role });
    res.status(201).json(user);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Failed to create user" });
  }
});

// DELETE /api/users/:id - delete user (prevent deleting default admin)
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role === "admin" && user.username === "admin") {
      return res
        .status(400)
        .json({ message: "Default admin user cannot be deleted" });
    }

    await User.findByIdAndDelete(id);
    res.json({ message: "User deleted" });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Failed to delete user" });
  }
});

module.exports = router;

