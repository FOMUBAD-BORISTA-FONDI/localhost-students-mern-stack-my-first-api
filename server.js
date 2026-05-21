// server.js
// IMPORTANT: dotenv.config() must be called BEFORE any process.env access
// It reads the .env file and loads all values into process.env

require("dotenv").config();
const express = require("express");
const app = express();

// Read from environment with sensible fallbacks
const PORT = process.env.PORT || 3000;
const ENV = process.env.NODE_ENV || "development";
const APP = process.env.APP_NAME || "API";
const VERSION = process.env.APP_VERSION || "1.0.0";

// Middleware
app.use(express.json()); // parse JSON request bodies
// Routes

// Health check shows safe config (never expose JWT_SECRET!)
app.get("/", (req, res) => {
  res.json({
    app: APP,
    version: VERSION,
    environment: ENV,
    status: "running",
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString(),
  });
});

// Config route safe to expose, no secrets
app.get("/config", (req, res) => {
  res.json({
    port: PORT,
    environment: ENV,
    jwtExpiry: process.env.JWT_EXPIRES_IN,
    note: "JWT_SECRET is never exposed here it stays server-side only",
  });
});


// Echo route useful for testing request bodies
app.post("/echo", (req, res) => {
  res.json({
    received: req.body,
    headers: {
      "content-type": req.headers["content-type"],
      "user-agent": req.headers["user-agent"],
    },
  });
});


// 404 handler must be the LAST route
app.use((req, res) => {
  res.status(404).json({ error: "Route not found", path: req.url });
});


// Start server
app.listen(PORT, () => {
  console.log(`\n [${APP}] Server running in ${ENV} mode`);
  console.log(` http://localhost:${PORT}`);
  console.log(` http://localhost:${PORT}/config`);
  console.log(` Run "npm run dev" to enable auto-restart\n`);
});
