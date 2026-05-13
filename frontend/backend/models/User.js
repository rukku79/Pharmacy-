const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // NOTE: plain text for demo; hash in real apps
    role: { type: String, enum: ["admin", "staff"], required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);

