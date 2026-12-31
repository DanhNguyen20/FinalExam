require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const morgan = require("morgan");
const path = require("path");
const os = require("os");

const { PORT = 3000, MONGODB_URI, JWT_SECRET } = process.env;
if (!MONGODB_URI || !JWT_SECRET) {
  console.error("Thiếu MONGODB_URI hoặc JWT_SECRET trong file .env (xem .env.example).");
  process.exit(1);
}

const app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "3mb" }));
app.use(morgan("dev"));
app.set("view engine", "pug");
app.set("views", path.join(__dirname, "views"));
app.get("/", (req, res) => res.render("index", { title: "Factory Plan" }));
app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (req, res) => res.json({ ok: true, database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));
app.use("/api/v2", require("./routes/v2"));
app.use((req, res) => req.path.startsWith("/api/") ? res.status(404).json({ message: "Không tìm thấy API." }) : res.redirect("/"));
app.use(require("./middleware/errorHandler"));

require("./config/db")(MONGODB_URI).then(() => {
  console.log("MongoDB connected");
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Factory Plan running at http://localhost:${PORT}`);
    Object.values(os.networkInterfaces()).flat().filter(n => n.family === "IPv4" && !n.internal)
      .forEach(n => console.log(`Điện thoại cùng Wi-Fi dùng địa chỉ: http://${n.address}:${PORT}`));
  });
}).catch(err => { console.error("MongoDB connection failed:", err.message); process.exit(1); });
