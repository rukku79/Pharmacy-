const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB connect
mongoose.connect("mongodb://localhost:27017/pharmacy")
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.log("MongoDB connection error:", err));

// test route
app.get("/", (req, res) => {
  res.send("Pharmacy backend running!");
});

// start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
